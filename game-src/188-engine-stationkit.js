// ---------- Station Kit Engine (Paul Perth Library, lib/engines/stationkit/stationkit.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Station Kit Engine (Paul Perth Library, lib/engines/stationkit/stationkit.js) · Paul, 12 Dec 2026 ("ใช้ engine ทำแบบ map อื่นได้ไม๊")
   A railway station's working parts for any map, toon 3D like the Mine Kit and Camp Kit, built in code (no pictures):
   - track(x1,x2,z,{y,buffer:-1|1}): ballast bed with sloped shoulders, timber sleepers, steel rails, a buffer stop at one end.
   - platform(x1,x2,z1,z2,{h,faces:[-1,1],face:'brick'|'concrete'}): paved deck, edge coping with the yellow line and tactile strip,
     brick or concrete face walls on the track sides, ramps at the ends.
   - canopy(x1,x2,z1,z2,{style:'heritage'|'modern'|'tin',color}): posts with brackets, corrugated or glass roof, valance, gutters.
     The roof fades to see-through when K.cut(x,z) says Kip stands under it (the game camera looks down at 45 degrees).
   - catenary(x1,x2,z,{side}), gates(x,z,{n,ry}), machine, bench, bin, board (departure board, returns {set(lines)}), clock, nameboard,
     lamp(x,z,{style}), shelter, footbridge(x,z1,z2,{h}), fence(x1,x2,z,{kind}), signal, planter.
   const K=STATIONKIT_ENGINE.create({gammaOut, heightAt:(x,z)=>y});  scene.add(K.root);  K.tick(dt, dark 0..1) each frame.
   K.solids: [[x,z,r],...] circles Kip cannot walk into.
   Meshes a host may reskin carry userData.role ('deck','face','roof','valance') and userData.size [w,h] in metres.  Units: game units (about metres), track level = the y given to track().
   gammaOut: the host has no sRGB output step (the game); colours then match the lab. */
(function(){'use strict';
function create(o){o=o||{};const GAMMA=!!o.gammaOut;const root=new THREE.Group();root.name='stationkit';const H0=o.heightAt||(()=>0);
const L2=c=>GAMMA?c:c.convertSRGBToLinear();const ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;
const grad=(()=>{const d=new Uint8Array([110,110,110,255,185,185,185,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const MC={};const M=(c,x)=>{const k=c+(x?JSON.stringify(Object.keys(x).map(q=>q+(x[q]&&x[q].uuid||x[q]))):'');if(MC[k])return MC[k];const m=new THREE.MeshToonMaterial(Object.assign({color:L2(new THREE.Color(c)),gradientMap:grad},x||{}));MC[k]=m;return m;};
const INK=new THREE.MeshBasicMaterial({color:0x22201e,side:THREE.BackSide});
function mesh(g,m,x,y,z,p){const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;(p||root).add(q);return q;}
const B=(p,w,h,d,c,x,y,z,ry)=>{const q=mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c,x,y+h/2,z,p);if(ry)q.rotation.y=ry;return q;};
const CY=(p,r1,r2,h,c,x,y,z,seg)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg||12),typeof c==='string'?M(c):c,x,y+h/2,z,p);
const grp=(x,y,z,ry,p)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;(p||root).add(g);return g;};
let seed=o.seed||31;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
const solids=[],glow=[],fades=[],boards=[],pools=[],clocks=[];
function cvTex(w,h,f,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.encoding=ENC();t.anisotropy=4;return t;}
/* ---------- textures (painted once) ---------- */
const TX={};
const pavers=()=>TX.pav||(TX.pav=cvTex(128,128,(x)=>{x.fillStyle='#b8b6b2';x.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const ox=(j%2)*16;x.fillStyle=['#c9c7c2','#c3c1bc','#cccac5','#c6c4bf'][(i+j*3)%4];x.fillRect(i*32+ox+1,j*16+1,30,14);}
  x.fillStyle='rgba(0,0,0,.05)';for(let n=0;n<220;n++)x.fillRect(Math.random()*128|0,Math.random()*128|0,1,1);}));
const ballast=()=>TX.bal||(TX.bal=cvTex(128,128,(x)=>{x.fillStyle='#8c857a';x.fillRect(0,0,128,128);for(let n=0;n<1400;n++){x.fillStyle=['#7a7368','#9d968a','#6c655c','#aaa396','#857e72','#b3ab9e'][n%6];const s=1+(n%3);x.fillRect(Math.random()*128|0,Math.random()*128|0,s+1,s);}}));
/* terracotta floor tiles, square, warm orange with light grout (Paul, 14 Dec 2026: Brick Town Station 'กระเบื้อง terracotta สีแนวเดียวกับเมือง'); platform({pave:'terracotta'}) */
const terraTiles=()=>TX.tpav||(TX.tpav=cvTex(128,128,(x)=>{x.fillStyle='#d9b48e';x.fillRect(0,0,128,128);const C=['#c96d42','#bf6339','#d27a4c','#b85e36','#cc7346','#c26840','#d48252'];let n=7;
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){n=(n*37+11)%97;const c=C[n%C.length];x.fillStyle=c;x.fillRect(i*32+1.5,j*32+1.5,29,29);
    x.fillStyle='rgba(255,236,210,.10)';x.fillRect(i*32+3,j*32+3,25,3);x.fillStyle='rgba(90,40,20,.10)';x.fillRect(i*32+3,j*32+26,25,3);
    for(let k=0;k<5;k++){n=(n*37+11)%97;x.fillStyle=n%2?'rgba(120,55,25,.16)':'rgba(255,220,180,.14)';x.fillRect(i*32+3+(n*7)%24,j*32+3+(n*13)%24,2,2);}}}));
/* red brick paving in a herringbone (Paul, 13 Dec 2026: Fremantle Station 'แก้ให้พื้นเป็นสีลายอิฐแดง'); platform({pave:'redbrick'}) */
const redPavers=()=>TX.rpav||(TX.rpav=cvTex(128,128,(x)=>{x.fillStyle='#8e4a36';x.fillRect(0,0,128,128);const C=['#b5563c','#a84c34','#bf6246','#9c4430','#b85a3e','#ac5038'];let n=0;
  for(let j=-2;j<10;j++)for(let i=-2;i<10;i++){const bx=i*16+j*16,by=j*16-i*16;/* two bricks of 16x8 per cell, one lying, one standing */
    for(const [dx,dy,w,h] of [[0,0,16,8],[0,8,8,16]]){const X=((bx+dx)%128+128)%128,Y=((by+dy)%128+128)%128;x.fillStyle=C[(n++*7+i*3+j)%C.length];
      for(const ox of[0,-128])for(const oy of[0,-128])x.fillRect(X+ox+1,Y+oy+1,w-2,h-2);}}
  x.globalAlpha=.10;for(let k=0;k<260;k++){x.fillStyle=k%2?'#000':'#fff';x.fillRect(Math.random()*128,Math.random()*128,1.5,1.5);}x.globalAlpha=1;}));
const brick=()=>TX.brk||(TX.brk=cvTex(64,64,(x)=>{x.fillStyle='#d8c8b0';x.fillRect(0,0,64,64);for(let j=0;j<16;j++)for(let i=-1;i<5;i++){const o=j%2?8:0;x.fillStyle=['#a8523a','#b45e42','#9c4a34','#bc6a48'][(i*3+j*5+12)%4];x.fillRect(i*16+o+1,j*4+1,15,3);}}));
const tin=c=>TX['t'+c]||(TX['t'+c]=cvTex(64,16,(x)=>{x.fillStyle=c;x.fillRect(0,0,64,16);for(let i=0;i<64;i+=4){x.fillStyle='rgba(255,255,255,.2)';x.fillRect(i,0,1,16);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i+2,0,1,16);}}));
const tactile=()=>TX.tac||(TX.tac=cvTex(32,32,(x)=>{x.fillStyle='#e8b81c';x.fillRect(0,0,32,32);x.fillStyle='#f6d052';for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.beginPath();x.arc(i*8+4,j*8+4,2.4,0,7);x.fill();}}));
function signTex(lines,bg,fg,w,h){const S=4;return cvTex(w*S,h*S,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>{let fs=(i?.34:.56)*H/(lines.length>1?1.25:1);x.font=`${i?'':'bold '}${fs|0}px system-ui,sans-serif`;while(x.measureText(l).width>W*.92&&fs>6){fs-=2;x.font=`${i?'':'bold '}${fs|0}px system-ui,sans-serif`;}x.fillText(l,W/2,lines.length>1?(i?H*.74:H*.36):H*.54);});});}
/* pool(x,y,z,r,c): a warm pool of light on the floor, faded in by tick() at night (Paul, 13 Dec 2026: 'ตอนกลางคืนก็ให้สถานีมีไฟส่องสว่างจากโคมไฟและหลอดไฟด้วย') */
const pool=(x,y,z,r,c,k)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r||2.2,28),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uC:{value:L2(new THREE.Color(c||'#ffd890'))},uA:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uC;uniform float uA;varying vec2 vU;void main(){float d=length(vU-.5)*2.;float a=uA*pow(max(0.,1.-d),1.6);gl_FragColor=vec4(uC*a,a);}'}));
  m.rotation.x=-Math.PI/2;m.position.set(x,y+.03,z);m.renderOrder=3;m.userData.k=k==null?.5:k;root.add(m);pools.push(m);return m;};
const glowM=c=>{const m=new THREE.MeshBasicMaterial({color:L2(new THREE.Color(c))});m.userData.day=L2(new THREE.Color('#e9e4d6'));m.userData.night=L2(new THREE.Color(c));glow.push(m);return m;};
/* ---------- track ---------- */
function track(x1,x2,z,op){op=op||{};const y=op.y==null?H0((x1+x2)/2,z):op.y,L=x2-x1,cx=(x1+x2)/2,g=grp(cx,y,z);
  const sh=new THREE.Shape();sh.moveTo(-1.75,-.5);sh.lineTo(1.75,-.5);sh.lineTo(1.25,.12);sh.lineTo(-1.25,.12);sh.lineTo(-1.75,-.5);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false});bg.rotateY(Math.PI/2);bg.translate(-L/2,0,0);
  const bt=ballast();const bm=M('#ffffff',{map:bt});bt.repeat.set(.25,.25);const bed=mesh(bg,bm,0,0,0,g);bed.castShadow=false;
  /* sleepers: one instanced mesh */const n=Math.floor(L/.62),sg=new THREE.BoxGeometry(.22,.12,2.3),sl=new THREE.InstancedMesh(sg,M('#6a5442'),n);const d=new THREE.Object3D();
  for(let i=0;i<n;i++){d.position.set(-L/2+.31+i*.62,.17,0);d.rotation.y=(rnd()-.5)*.02;d.updateMatrix();sl.setMatrixAt(i,d.matrix);}sl.receiveShadow=true;g.add(sl);
  [-.72,.72].forEach(s=>{B(g,L,.07,.16,'#5a534c',0,.23,s);B(g,L,.06,.07,'#9aa0a6',0,.3,s);});/* rail foot + head (polished top) */
  if(op.buffer){const bx=op.buffer*(L/2-1.2),bs=grp(bx,0,0,op.buffer<0?Math.PI:0,g);B(bs,.6,.5,2.4,'#c03a2a',.2,.2,0);[-.72,.72].forEach(s=>{B(bs,.9,.8,.18,'#3a3a3a',-.1,.2,s);CY(bs,.16,.16,.2,'#e8e2d0',-.6,.55,s,10).rotation.z=Math.PI/2;});B(bs,.2,.24,2.2,'#f2c230',.36,.55,0);
    solids.push([cx+bx,z,1.2]);}
  return{y:y+.36,g};}
/* ---------- platform ---------- */
function platform(x1,x2,z1,z2,op){op=op||{};const h=op.h==null?.82:op.h,top=op.top==null?0:op.top,w=x2-x1,d=z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2,g=grp(cx,top,cz);
  const pt=op.pave==='redbrick'?redPavers():op.pave==='terracotta'?terraTiles():pavers();const PR=op.pave==='redbrick'?2:op.pave==='terracotta'?1.6:2.4;const pm=M('#ffffff',{map:pt});const deck=B(g,w,.12,d,pm,0,-.12,0);deck.userData.role='deck';deck.userData.size=[w,d];deck.material=M('#ffffff',{map:(()=>{const t=pt.clone();t.needsUpdate=true;t.repeat.set(w/PR,d/PR);return t;})()});
  const faceM=op.face==='concrete'?M('#b9b4aa'):M('#ffffff',{map:(()=>{const t=brick().clone();t.needsUpdate=true;t.repeat.set(w/3,h/1.2);return t;})()});
  const fc=B(g,w,h,d-.2,faceM,0,-h-.12,0);fc.userData.role='face';fc.userData.size=[w,h];
  (op.faces||[-1]).forEach(s=>{const ez=s*(d/2);B(g,w,.1,.42,'#e6e1d6',0,-.06,ez-s*.18);/* coping */B(g,w,.012,.1,'#f2c230',0,.0,ez-s*.46);/* yellow line */
    const tm=M('#ffffff',{map:(()=>{const t=tactile().clone();t.needsUpdate=true;t.repeat.set(w/.5,1);return t;})()});B(g,w,.012,.4,tm,0,0,ez-s*.78);});
  /* ramps down at the ends */[-1,1].forEach(e=>{const rg=new THREE.BoxGeometry(1.6,.12,d-.6);const r=mesh(rg,M('#c9c4b9'),e*(w/2+.75),-h*.5,0,g);r.rotation.z=-e*Math.atan2(h,1.6);});/* sloping down away from the platform (the sign was flipped: the ramps stood up like boards, Paul 13 Dec 2026) */
  return{g,top};}
/* ---------- canopy (fades when Kip stands under it) ---------- */
function canopy(x1,x2,z1,z2,op){op=op||{};const st=op.style||'heritage',w=x2-x1,d=z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2,top=op.top==null?0:op.top,ht=op.h||3.1,g=grp(cx,top,cz);
  const fade=[];const FM=(c,x)=>{const m=new THREE.MeshToonMaterial(Object.assign({color:L2(new THREE.Color(c)),gradientMap:grad,transparent:true,opacity:1},x||{}));fade.push(m);return m;};
  const postC=st==='modern'?'#eef0f2':st==='tin'?'#7a5a3a':'#efe6d0',roofC=op.color||(st==='modern'?'#9fd0e6':st==='tin'?'#a8aeb2':'#3f6f5a');
  const posts=[];for(let x=-w/2+1.2;x<=w/2-1.1;x+=(st==='modern'?6:4.2))posts.push(x);
  posts.forEach(px=>{const p=st==='modern'?B(g,.22,ht,.22,FM(postC),px,0,0):CY(g,.09,.11,ht,FM(postC),px,0,0,10);
    if(st==='heritage'){[-1,1].forEach(s=>{const br=mesh(new THREE.TorusGeometry(.42,.035,5,10,Math.PI/2),FM('#efe6d0'),px,ht-.42,s*.02,g);br.rotation.y=s>0?Math.PI/2:-Math.PI/2;br.rotation.z=Math.PI;});
      B(g,.26,.12,.26,FM('#d8cdb2'),px,0,0);}
    solids.push([root.position.x+cx+px,cz,.25]);});
  if(st==='modern'){B(g,w,.16,.3,FM('#eef0f2'),0,ht,-d/2+.15);B(g,w,.16,.3,FM('#eef0f2'),0,ht,d/2-.15);B(g,w,.18,.3,FM('#eef0f2'),0,ht,0);
    for(let x=-w/2;x<=w/2+.01;x+=3)B(g,.12,.14,d,FM('#eef0f2'),x,ht+.02,0);const gl=B(g,w,.05,d,FM(roofC,{opacity:.55}),0,ht+.14,0);gl.material.userData.base=.55;gl.castShadow=false;}
  else{const rm=FM('#ffffff',{map:(()=>{const t=tin(roofC).clone();t.needsUpdate=true;t.repeat.set(w/1.2,1);return t;})(),side:THREE.DoubleSide});
    if(st==='tin'){const r=B(g,w+.4,.06,d+.5,rm,0,ht,0);r.rotation.x=-.12;r.userData.role='roof';r.userData.size=[w+.4,d+.5];}
    else{[-1,1].forEach(s=>{const r=B(g,w+.4,.06,d/2+.35,rm,0,ht+.28,s*(d/4+.08));r.rotation.x=s*.28;r.userData.role='roof';r.userData.size=[w+.4,d/2+.35];});
      /* valance: scalloped boards along both long edges */const vt=cvTex(64,16,(x)=>{x.fillStyle='#efe6d0';for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*8,0);x.lineTo(i*8+8,0);x.lineTo(i*8+8,9);x.arc(i*8+4,9,4,0,Math.PI);x.lineTo(i*8,0);x.fill();}x.fillStyle='#c8503a';x.fillRect(0,0,64,3);},w/2,1);
      vt.wrapT=THREE.ClampToEdgeWrapping;[-1,1].forEach(s=>{const v=mesh(new THREE.PlaneGeometry(w+.4,.5),FM('#ffffff',{map:vt,alphaTest:.5,side:THREE.DoubleSide}),0,ht-.05,s*(d/2+.43),g);v.castShadow=true;v.userData.role='valance';v.userData.size=[w+.4,.5];});}
    B(g,w+.4,.12,.14,FM('#8a9096'),0,ht-.1,d/2+.36);B(g,w+.4,.12,.14,FM('#8a9096'),0,ht-.1,-d/2-.36);/* gutters */}
  fades.push({x1:root.position.x+x1-.6,x2:root.position.x+x2+.6,z1:z1-.8,z2:z2+.5,mats:fade,cur:1,tgt:1});/* lights under the roof: a strip of lamps along the middle and pools on the platform below */{const lt=B(g,w-1.2,.05,.12,glowM('#fff6dc'),0,ht-.12,0);lt.castShadow=false;for(let px=-w/2+2;px<=w/2-1.9;px+=4)pool(root.position.x*0+cx+px,top,cz,2.2,'#fff0c8',.4);}
  return g;}
function cut(px,pz){for(const f of fades)f.tgt=px>f.x1&&px<f.x2&&pz>f.z1&&pz<f.z2?.08:1;}
/* ---------- overhead wires ---------- */
function catenary(x1,x2,z,op){op=op||{};const s=op.side||-1,y=op.y==null?0:op.y,g=grp(0,y,z);const xs=[];for(let x=x1;x<=x2+.01;x+=op.span||9)xs.push(x);
  xs.forEach(x=>{B(g,.18,4.6,.18,'#7a8086',x,0,s*2.2);B(g,.12,.12,2.6,'#7a8086',x,4.2,s*1.0);B(g,.06,.5,.06,'#5a6066',x,3.75,0);CY(g,.05,.05,.18,'#d8d0c0',x,3.95,s*1.9,6);});
  B(g,x2-x1,.025,.025,'#2a2e33',(x1+x2)/2,3.72,0);B(g,x2-x1,.025,.025,'#2a2e33',(x1+x2)/2,4.25,0);
  for(let x=x1+1.5;x<x2;x+=3)B(g,.015,.53,.015,'#2a2e33',x,3.72,0);return g;}
/* ---------- furniture ---------- */
function gates(x,z,op){op=op||{};const n=op.n||4,g=grp(x,op.y||0,z,op.ry||0);const W=1.05,fl=[];
  for(let i=0;i<=n;i++){const gx=(i-n/2)*W;B(g,.26,1.0,1.2,'#5a636c',gx,0,0);B(g,.28,.08,1.22,'#3a4148',gx,1.0,0);const led=B(g,.1,.06,.12,glowM(i%2?'#46e07a':'#46e07a'),gx,1.06,.45);led.castShadow=false;
    if(i<n){[-1,1].forEach(s=>{const x0=gx+W/2+s*.24,p=B(g,.42,.5,.03,M('#e04a3a',{transparent:true,opacity:.8}),x0,.42,0);p.castShadow=false;fl.push({p,s,x0,lane:i});});}}
  B(g,.3,1.0,1.2,'#5a636c',-n/2*W-.6,0,0);solids.push([x-n/2*W-.6,z,.4]);
  /* open(v, lane): the two flaps of a lane (all lanes when lane is null) fold back towards their posts, v 0 shut .. 1 open */
  g.userData.lanes=[...Array(n)].map((_,i)=>x+(i-n/2)*W+W/2);g.userData.open=(v,lane)=>fl.forEach(f=>{const o=lane==null||f.lane===lane?v:0;f.p.scale.x=1-.85*o;f.p.position.x=f.x0+f.s*.18*o;});return g;}
function machine(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);B(g,.8,1.6,.5,op.color||'#2f6f8f',0,0,0);const s=B(g,.5,.45,.02,glowM('#8fe0ff'),0,1.05,.26);s.castShadow=false;B(g,.3,.1,.08,'#1d2226',0,.7,.27);solids.push([x,z,.5]);return g;}
function bench(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);B(g,1.7,.07,.46,'#a8743e',0,.44,0);B(g,1.7,.36,.06,'#a8743e',0,.54,-.22);[-.7,.7].forEach(l=>{B(g,.06,.46,.44,'#3a3f46',l,0,0);});return g;}
function bin(x,z,op){op=op||{};const g=grp(x,op.y||0,z);CY(g,.24,.22,.8,'#3a6a4a',0,0,0,12);CY(g,.26,.26,.06,'#2a4a36',0,.8,0,12);return g;}
function board(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);[-1,1].forEach(s=>B(g,.08,2.3,.08,'#3a3f46',s*1.25,0,-.05));
  const c=document.createElement('canvas');c.width=256;c.height=96;const t=new THREE.CanvasTexture(c);t.encoding=ENC();const mt=new THREE.MeshBasicMaterial({map:t});
  B(g,2.7,.95,.12,'#1d2226',0,1.9,0);const f=mesh(new THREE.PlaneGeometry(2.56,.84),mt,0,2.375,.065,g);f.castShadow=false;
  const api={g,set(lines){const k=lines.join('|');if(k===api.k)return;api.k=k;const x=c.getContext('2d');x.fillStyle='#0e1216';x.fillRect(0,0,256,96);x.font='bold 17px monospace';x.textAlign='left';
    lines.forEach((l,i)=>{x.fillStyle=Array.isArray(l)?l[1]:(i?'#f0f0e0':'#ffb020');x.fillText(Array.isArray(l)?l[0]:l,10,24+i*27);});t.needsUpdate=true;}};boards.push(api);api.set(['','']);return api;}
function clock(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);B(g,.08,2.6,.08,'#2f3a44',0,0,0);
  const face=cvTex(64,64,(x)=>{x.fillStyle='#2f3a44';x.beginPath();x.arc(32,32,32,0,7);x.fill();x.fillStyle='#f8f6ee';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.strokeStyle='#22262a';x.lineWidth=2;for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(32+Math.cos(a)*22,32+Math.sin(a)*22);x.lineTo(32+Math.cos(a)*26,32+Math.sin(a)*26);x.stroke();}});
  [-1,1].forEach(s=>{const m=mesh(new THREE.CircleGeometry(.36,20),M('#ffffff',{map:face}),0,2.75,s*.07,g);if(s<0)m.rotation.y=Math.PI;
    /* hands that follow the real clock (Paul, 13 Dec 2026: 'ให้นาฬิกาในสถานีปรับตามเวลาจริง'); tick() turns them */
    const hand=(L,W,c)=>{const p=new THREE.Group();p.position.set(0,2.75,s*.085);g.add(p);const b=new THREE.Mesh(new THREE.BoxGeometry(W,L,.012),M(c));b.position.y=L/2-.03;b.castShadow=false;p.add(b);return p;};
    clocks.push({h:hand(.17,.035,'#22262a'),m:hand(.25,.025,'#22262a'),sec:hand(.27,.01,'#c8402e'),s});});
  {const d=mesh(new THREE.SphereGeometry(.025,8,6),M('#22262a'),0,2.75,0,g);d.scale.z=4;}CY(g,.38,.38,.12,'#2f3a44',0,2.69,0,20).rotation.x=Math.PI/2;return g;}
function nameboard(x,z,text,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);const w=op.w||3.4;[-1,1].forEach(s=>B(g,.1,2.4,.1,op.post||'#2f3a44',s*(w/2-.15),0,0));
  const t=signTex([text].concat(op.sub?[op.sub]:[]),op.bg||'#1f4f8a','#ffffff',Math.round(w*40),40);B(g,w,.72,.1,M('#ffffff',{map:t}),0,1.85,0);return g;}
function lamp(x,z,op){op=op||{};const st=op.style||'heritage',g=grp(x,op.y||0,z,op.ry||0);
  if(st==='modern'){B(g,.12,3,.12,'#8a9096',0,0,0);B(g,.7,.1,.2,'#8a9096',.3,3,0);const l=B(g,.6,.04,.16,glowM('#fff4d0'),.32,2.96,0);l.castShadow=false;}
  else{CY(g,.06,.08,2.8,st==='tin'?'#4a3a2a':'#2f4a3a',0,0,0,8);CY(g,.12,.18,.12,'#2f4a3a',0,2.8,0,8);const l=CY(g,.16,.12,.34,glowM('#ffe6a0'),0,2.92,0,8);l.castShadow=false;CY(g,.02,.2,.16,'#2f4a3a',0,3.26,0,8);}if(op.pool!==false)pool(x+(st==='modern'?.3*Math.cos(op.ry||0):0),op.y||0,z,op.r||2.6,st==='modern'?'#fff0d0':'#ffcf80',.55);return g;}
function shelter(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);const w=op.w||3;B(g,w,.08,1.3,'#8a9096',0,2.3,0);[-1,1].forEach(s=>B(g,.08,2.3,.08,'#8a9096',s*w/2,0,-.55));
  const gl=B(g,w,1.9,.04,M('#bfe4f0',{transparent:true,opacity:.35}),0,.3,-.6);gl.castShadow=false;[-1,1].forEach(s=>{const q=B(g,.04,1.9,1.1,M('#bfe4f0',{transparent:true,opacity:.35}),s*w/2,.3,-.05);q.castShadow=false;});bench(0,-.25,{y:0}).position.set(x,op.y||0,z-.25);return g;}
let PLT=null;function plateTex(){if(PLT)return PLT;const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#8a939b';g.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=10)for(let x=(y/10%2)*5;x<128;x+=10){g.save();g.translate(x+3,y+3);g.rotate((y/10%2?1:-1)*.7);g.fillStyle='#a9b1b8';g.fillRect(-3,-1,6,2);g.fillStyle='#6f7880';g.fillRect(-3,1,6,1);g.restore();}
  g.fillStyle='#5d666e';g.fillRect(0,0,128,3);g.fillRect(0,0,3,128);g.fillStyle='#4e565d';for(const [x,y] of[[8,8],[120,8],[8,120],[120,120],[64,8],[8,64]]){g.beginPath();g.arc(x,y,2.4,0,7);g.fill();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=ENC();t.anisotropy=4;PLT=t;return t;}
function footbridge(x,z1,z2,op){op=op||{};const h=op.h||4.6,y=op.y||0,g=grp(x,y,0);const L=z2-z1,cz=(z1+z2)/2;const c=op.color||'#5a7a8a',glass=M('#bfe4f0',{transparent:true,opacity:.35});
  /* the span: a steel deck with glass sides and a light roof, on slim columns */
  B(g,1.9,.18,L+1.6,c,0,h,cz);
  /* steel deck detail (Paul, 13 Dec 2026): checker plate in panels with bolted seams, yellow edge lines; cross beams underneath */
  {const dl=L+1.6,tx=plateTex();const pt=tx.clone();pt.needsUpdate=true;pt.repeat.set(1,dl/1.9);const q=mesh(new THREE.PlaneGeometry(1.86,dl),M('#ffffff',{map:pt}),0,h+.185,cz,g);q.rotation.x=-Math.PI/2;q.castShadow=false;
    [-1,1].forEach(s=>{B(g,.06,.012,dl,'#e8c04a',s*.84,h+.18,cz).castShadow=false;B(g,.1,.22,dl,'#46606e',s*.95,h-.04,cz);});
    for(let zz=z1-.8+.6;zz<z2+.8;zz+=1.2)B(g,1.86,.14,.12,'#46606e',0,h-.14,zz);}
  [-1,1].forEach(s=>{const q=B(g,.04,1.1,L+1.6,glass,s*.93,h+.18,cz);q.castShadow=false;B(g,.08,.08,L+1.6,c,s*.93,h+1.3,cz);});
  if(!op.walk){B(g,2.1,.08,L+1.8,c,0,h+2.1,cz);for(let zz=z1-.8;zz<=z2+.81;zz+=(L+1.6)/4)[-1,1].forEach(s=>B(g,.07,2.1,.07,c,s*.95,h+.18,zz));}/* a walkable bridge has no roof: the camera must see Kip on it */
  /* each end: a stair flight down along the platform, with handrails, on four columns */
  [z1,z2].forEach(zz=>{[-.85,.85].forEach(s=>[-.6,.6].forEach(t=>B(g,.12,h,.12,c,s,0,zz+t)));
    const run=4.2,st=new THREE.Group();st.position.set(-1.0-run/2,h/2,zz);g.add(st);const ang=Math.atan2(h,run);
    [-1,1].forEach(s=>{const sg=B(st,Math.hypot(h,run),.34,.08,'#46606e',0,-.3,s*.66);sg.rotation.z=ang;const r=B(st,Math.hypot(h,run),.06,.06,c,0,.85,s*.66);r.rotation.z=ang;});
    /* real steps (Paul, 13 Dec 2026): treads with a yellow nosing and open risers, between two steel stringers */
    {const N=Math.max(8,Math.round(h/.22)),dx=run/N,dy=h/N,foot=-1.0-run;const tg=new THREE.BoxGeometry(dx+.02,.06,1.24),rg=new THREE.BoxGeometry(.04,dy-.04,1.24),ng=new THREE.BoxGeometry(.07,.065,1.24);
      const tm=new THREE.InstancedMesh(tg,M('#8e959c',{map:plateTex()}),N),rm=new THREE.InstancedMesh(rg,M('#6a737c'),N),nm=new THREE.InstancedMesh(ng,M('#e8c04a'),N),d=new THREE.Object3D();
      for(let i=0;i<N;i++){const top=(i+1)*dy;d.position.set(foot+(i+.5)*dx,top-.03,zz);d.updateMatrix();tm.setMatrixAt(i,d.matrix);
        d.position.set(foot+i*dx+.02,top-dy/2-.01,zz);d.updateMatrix();rm.setMatrixAt(i,d.matrix);d.position.set(foot+i*dx+.035,top-.028,zz);d.updateMatrix();nm.setMatrixAt(i,d.matrix);}
      [tm,rm,nm].forEach(m=>{m.castShadow=m.receiveShadow=true;g.add(m);});}
    for(let i=0;i<10;i++){const f=i/9;B(g,.08,1,.08,c,-1.0-run*(1-f),0,zz+.66);}
    if(!op.walk)solids.push([x,zz,1.1],[x-1.0-run*.5,zz,1.1]);});g.userData.walk={x,h,run:4.2,top:x-1.0,foot:x-1.0-4.2,z1,z2,d0:x-.95,d1:x+.95};return g;}
function fence(x1,x2,z,op){op=op||{};const k=op.kind||'palisade',y=op.y||0,g=grp(0,y,z);const L=x2-x1;
  if(k==='wire'){for(let x=x1;x<=x2+.01;x+=2.5)B(g,.06,1.4,.06,'#7a7f84',x,0,0);B(g,L,1.3,.02,M('#9aa0a6',{transparent:true,opacity:.35}),(x1+x2)/2,.05,0).castShadow=false;}
  else{B(g,L,.08,.08,'#2f3a44',(x1+x2)/2,.3,0);B(g,L,.08,.08,'#2f3a44',(x1+x2)/2,1.15,0);const n=Math.floor(L/.16),bg=new THREE.BoxGeometry(.04,1.4,.04),im=new THREE.InstancedMesh(bg,M('#2f3a44'),n),d=new THREE.Object3D();
    for(let i=0;i<n;i++){d.position.set(x1+.08+i*.16,.7,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.castShadow=true;g.add(im);}return g;}
function signal(x,z,op){op=op||{};const g=grp(x,op.y||0,z,op.ry||0);B(g,.12,3,.12,'#3a3f46',0,0,0);B(g,.36,.8,.26,'#1d2226',0,3,0);const r=CY(g,.09,.09,.06,glowM('#ff3a30'),0,3.55,.14,10);r.rotation.x=Math.PI/2;const gr=CY(g,.09,.09,.06,glowM('#3ad070'),0,3.25,.14,10);gr.rotation.x=Math.PI/2;return g;}
function planter(x,z,op){op=op||{};const g=grp(x,op.y||0,z);B(g,1.4,.5,.6,'#b9b4aa',0,0,0);for(let i=0;i<5;i++){const b=mesh(new THREE.IcosahedronGeometry(.22+rnd()*.12,1),M(['#5f8a4a','#6f9a52','#e0607a','#f2c230'][i%4]),-.5+i*.25,.6,(rnd()-.5)*.2,g);}solids.push([x,z,.75]);return g;}
/* ---------- underground: a cut-away station box (no ceiling, so the 45-degree camera looks in) ---------- */
const tiles=()=>TX.til||(TX.til=cvTex(64,32,(x)=>{x.fillStyle='#c8ccce';x.fillRect(0,0,64,32);for(let j=0;j<4;j++)for(let i=-1;i<5;i++){const o=j%2?8:0;x.fillStyle=['#f2f3f0','#eceeea','#f6f6f2'][(i+j)%3];x.fillRect(i*16+o+1,j*8+1,15,7);}}));
function tunnel(x1,x2,zb,zf,op){op=op||{};const y=op.y||0,h=op.h||5.2,g=grp(0,y,0),L=x2-x1,cx=(x1+x2)/2,col=op.color||'#2f6f9a',trk=op.tracks||[];
  const tm=M('#ffffff',{map:(()=>{const t=tiles().clone();t.needsUpdate=true;t.repeat.set(L/2,h/1.2);return t;})()});
  B(g,L+2,.2,zf-zb+1,'#55595d',cx,-.2,(zb+zf)/2);/* trough floor */
  B(g,L+2,h,.6,tm,cx,0,zb-.3);B(g,L+2,.5,.62,col,cx,h*.34,zb-.29);/* back wall, colour band */
  const nt=signTex([op.name||'STATION'],col,'#ffffff',200,30);for(let x=x1+4;x<x2-2;x+=9){B(g,3.6,.55,.08,M('#ffffff',{map:nt}),x,h*.5,zb+.04);}
  for(let x=x1+8.5;x<x2-4;x+=9){B(g,2.2,1.4,.06,'#2a2e33',x,1.2,zb+.03);B(g,2,1.2,.04,M(['#e8a23a','#3a9ad8','#d84a5a','#5ab86a'][Math.floor(rnd()*4)]),x,1.3,zb+.07);}
  const ls=B(g,L+2,.12,.18,glowM('#fff6dc'),cx,h-.6,zb+.05);ls.castShadow=false;
  /* end walls with a dark tunnel mouth round each track */
  [x1-1,x2+1].forEach((ex,e)=>{const zs=[zb].concat(trk.flatMap(t=>[t-1.9,t+1.9])).concat([zf]);
    for(let i=0;i<zs.length;i+=2){const a=zs[i],b=zs[i+1];if(b-a>.05)B(g,.6,h,b-a,tm,ex,0,(a+b)/2);}
    trk.forEach(t=>{B(g,.6,h-3.6,3.8,tm,ex,3.6,t);const m=B(g,.05,3.6,3.8,M('#0c0e10'),ex+(e?.28:-.28),0,t);m.castShadow=false;const r=mesh(new THREE.CylinderGeometry(1.9,1.9,.62,20,1,false,0,Math.PI),tm,ex,3.6,t,g);r.rotation.z=Math.PI/2;r.rotation.y=0;});
    B(g,.7,.18,zf-zb,'#6a6e72',ex,h,(zb+zf)/2);});
  B(g,L+2.6,.18,.7,'#6a6e72',cx,h,zb-.3);/* cut edge on top of the walls */
  return g;}
function pillar(x,z,op){op=op||{};const h=op.h||5.2,g=grp(x,op.y||0,z);const tm=M('#ffffff',{map:tiles()});B(g,.7,h,.7,tm,0,0,0);B(g,.74,.4,.74,op.color||'#2f6f9a',0,1.6,0);B(g,.9,.2,.9,'#6a6e72',0,h,0);solids.push([x,z,.6]);return g;}
function escalator(x,z,op){op=op||{};const len=op.len||6,h=op.h||3.6,g=grp(x,op.y||0,z,op.ry||0),ang=Math.atan2(h,len),hyp=Math.hypot(h,len);
  const tr=new THREE.Group();tr.position.set(0,h/2,len/2);tr.rotation.x=-ang;g.add(tr);
  B(tr,1.3,.5,hyp,'#8a9096',0,-.5,0);const st=B(tr,1,.06,hyp,M('#3a3e44'),0,0,0);[-1,1].forEach(s=>{B(tr,.12,.9,hyp,M('#bfe4f0',{transparent:true,opacity:.45}),s*.6,0,0).castShadow=false;B(tr,.1,.08,hyp,'#1d2226',s*.6,.9,0);});
  B(g,1.4,.1,1.2,'#9aa0a6',0,0,-.5);B(g,1.4,.1,1.2,'#9aa0a6',0,h,len+.5);return g;}
function ink(g,s){g.traverse(c=>{if(c.isMesh&&!c.isInstancedMesh&&!c.userData.noInk&&c.material!==INK&&!c.material.transparent&&c.material.isMeshToonMaterial){const e=new THREE.Mesh(c.geometry,INK);e.scale.setScalar(1+(s||.03));e.userData.noInk=1;e.castShadow=false;c.add(e);}});}
function tick(dt,dark){dark=dark||0;for(const m of glow){m.color.copy(m.userData.day).lerp(m.userData.night,Math.min(1,.35+dark));}
  for(const p of pools)p.material.uniforms.uA.value=p.userData.k*Math.max(0,Math.min(1,(dark-.15)/.5));
  if(clocks.length){const t=new Date(),sec=t.getSeconds()+t.getMilliseconds()/1000,mi=t.getMinutes()+sec/60,hr=(t.getHours()%12)+mi/60;
    for(const c of clocks){const k=-c.s;c.h.rotation.z=k*hr/12*6.2832;c.m.rotation.z=k*mi/60*6.2832;c.sec.rotation.z=k*Math.floor(sec)/60*6.2832;}}
  for(const f of fades){if(Math.abs(f.cur-f.tgt)<.001)continue;f.cur+=(f.tgt-f.cur)*Math.min(1,dt*6);for(const m of f.mats){const b=m.userData.base||1;m.opacity=f.cur*b;m.depthWrite=f.cur>.9;}}}
return{root,pool,clocks,track,platform,canopy,cut,catenary,tunnel,pillar,escalator,gates,machine,bench,bin,board,clock,nameboard,lamp,shelter,footbridge,fence,signal,planter,ink,tick,solids,boards};}
window.STATIONKIT_ENGINE={create};})();
