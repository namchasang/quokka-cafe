/* ===== Fishing 3: on-screen gauge (Paul, 21 Dec 2026: 'ตกปลา' from his reference pictures; Look Lab) =====
   Look Lab: ?fish3 (remembered qc-fish3 until ?nofish3). FISH3_LIVE=false. window.__FISH3
   Same rules as fishing 2 (part 188-fish2: wait for the bite, tap, rare fish fight with a needle). Only the look changes:
   the fishing card is hidden and the game stays on screen; Kip casts a rod: the float flies out, dips under and bobs back up, with the spot's name and 1-5 stars (fish rarity) above it,
   and a curved gauge sits at the bottom: while waiting it breathes, on a bite a gold timer drains along the arc ('Tap now!'),
   in a fight a needle sweeps the arc and the gold zone is the target. Every tap is rated with a big brushed word:
   Perfect / Great / Good / Miss / Too soon / Too slow; a catch shows 'Caught!' with the fish and its stars.
   Tap anywhere (or Space) = the old Reel button; 'Cast again' and 'Done' stay as small buttons. */
var FISH3_LIVE=true;
const FISH3=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nofish3\b/.test(q))localStorage.removeItem('qc-fish3');else if(/[?&#]fish3\b/.test(q))localStorage.setItem('qc-fish3','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-fish3')==='1';}catch(e){}
  const F={on:(FISH3_LIVE||lab)&&!!(window.__FISH2&&window.__FISH2.on)};if(!F.on)return F;
  const st=document.createElement('style');st.textContent=
   'body.fish3 #act,body.fish3 #h2act,body.fish3 #h2quest,body.fish3 #h2photo,body.fish3 #chatBtn,body.fish3 #h2track{display:none!important}body.fish3 #fishOv{background:transparent!important;pointer-events:none}body.fish3 #fishOv .card{display:none!important}'+
   '#f3{position:fixed;inset:0;z-index:60;display:none;font-family:Kanit,system-ui,sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none}body.fish3 #f3{display:block}'+
   '#f3 .bar{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,92vw);text-align:center;pointer-events:none}'+
   '#f3 canvas{display:block;width:100%;height:auto}'+
   '#f3 .nm{position:absolute;left:0;right:0;top:-26px;font:600 15px Kanit,system-ui;color:#fff6e0;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.6)}'+
   '#f3 .hint{margin:2px auto 0;display:inline-block;padding:4px 14px;border-radius:8px;background:linear-gradient(90deg,transparent,rgba(12,20,36,.72) 15%,rgba(12,20,36,.72) 85%,transparent);font:500 13px Kanit,system-ui;color:#f4ead6}'+
   '#f3 .key{display:inline-block;margin:6px 6px 0 0;padding:1px 8px;border-radius:5px;background:#fffaf0;color:#2a2418;font:600 12px Kanit,system-ui;box-shadow:0 2px 0 #8a7a5a}'+
   '#f3 .btns{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));display:flex;gap:8px;pointer-events:auto}'+
   '#f3 .btns button{font:600 14px Kanit,system-ui;padding:8px 14px;border-radius:12px;border:2px solid #e0903a;background:linear-gradient(#fffefb,#ffe9b8);color:#6a3a12;box-shadow:0 3px 0 #b8641f;cursor:pointer}'+
   '#f3 .btns button.ghost{border-color:#c8b48a;background:rgba(255,250,240,.9);color:#5a4a30;box-shadow:0 3px 0 #9a8a6a}'+
   '#f3 .word{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.6) rotate(-6deg);font:italic 800 clamp(38px,9vmin,76px) Georgia,"Times New Roman",serif;letter-spacing:1px;background:linear-gradient(#fffbe6,#ffd56a 45%,#d98a1e);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(70,30,0,.75)) drop-shadow(0 0 12px rgba(255,190,80,.6));opacity:0;pointer-events:none;white-space:nowrap}'+
   '#f3 .word.go{animation:f3w 1.1s ease-out forwards}#f3 .word.bad{background:linear-gradient(#ffffff,#c9d6e6 50%,#7d8ea6);-webkit-background-clip:text;background-clip:text}'+
   '#f3 .burst{position:absolute;left:50%;top:34%;width:min(46vmin,320px);height:min(22vmin,150px);transform:translate(-50%,-50%);pointer-events:none;opacity:0;background:radial-gradient(ellipse,rgba(255,200,90,.55),rgba(255,160,40,.15) 45%,transparent 70%)}#f3 .burst.go{animation:f3b .9s ease-out forwards}'+
   '#f3 .catch{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;opacity:0;transition:opacity .3s}#f3 .catch.on{opacity:1}'+
   '#f3 .catch b{display:block;font:italic 800 clamp(34px,8vmin,64px) Georgia,serif;background:linear-gradient(#fffbe6,#ffd56a 45%,#d98a1e);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(70,30,0,.75))}'+
   '#f3 .catch span{display:inline-block;margin-top:4px;padding:4px 16px;border-radius:10px;background:rgba(12,20,36,.72);color:#fff3d6;font:600 16px Kanit,system-ui}#f3 .catch i{font-style:normal;color:#ffd56a}'+
   '#f3lbl .st{display:block;text-align:center;font:700 13px Kanit,system-ui;letter-spacing:1px;color:#ffd56a;text-shadow:0 1px 2px #000}'+'#f3lbl{text-align:center;position:fixed;z-index:59;transform:translate(-50%,-50%);font:700 15px Kanit,system-ui;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,40,40,.8);pointer-events:none;display:none;white-space:nowrap}body.fish3 #f3lbl{display:block}'+
   '@keyframes f3w{0%{opacity:0;transform:translate(-50%,-50%) scale(.5) rotate(-6deg)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.12) rotate(-4deg)}35%{transform:translate(-50%,-50%) scale(1) rotate(-4deg)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) scale(1) rotate(-4deg)}}'+
   '@keyframes f3b{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.4)}}';
  document.head.appendChild(st);
  const T=x=>{try{return typeof tr==='function'?tr(x):x;}catch(e){return x;}},TN=(k,...v)=>{let o=T(k);v.forEach(x=>{o=o.replace('#',x);});return o;};
  const ui=document.createElement('div');ui.id='f3';ui.innerHTML='<div class="burst"></div><div class="word"></div><div class="catch"><b>Caught!</b><span></span></div>'+
    '<div class="bar"><div class="nm"></div><canvas width="880" height="330"></canvas><div class="hint"></div><div><span class="key">Space</span><span class="key">Tap</span></div></div>'+
    '<div class="btns"><button type="button" class="again">Cast again</button><button type="button" class="ghost done">Done</button></div>';
  try{ui.querySelector('.again').textContent=T('Cast again');ui.querySelector('.done').textContent=T('Done');ui.querySelectorAll('.key')[1].textContent=T('Tap');}catch(e){}document.body.appendChild(ui);const lbl=document.createElement('div');lbl.id='f3lbl';document.body.appendChild(lbl);
  const cv=ui.querySelector('canvas'),cx=cv.getContext('2d'),word=ui.querySelector('.word'),burst=ui.querySelector('.burst'),cat=ui.querySelector('.catch'),nm=ui.querySelector('.nm'),hint=ui.querySelector('.hint'),bAgain=ui.querySelector('.again'),bDone=ui.querySelector('.done');
  const reel=()=>document.getElementById('fsReel');
  /* tap anywhere on the screen = the Reel button */
  ui.addEventListener('pointerdown',e=>{if(e.target.closest('.btns'))return;e.preventDefault();const g=fishG;if(!g)return;if(g.again){again();return;}g.hold=true;});
  ['pointerup','pointercancel','pointerleave'].forEach(n=>ui.addEventListener(n,()=>{if(fishG)fishG.hold=false;}));
  function again(){const r=reel();if(r)r.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));}
  bAgain.addEventListener('click',again);bDone.addEventListener('click',()=>{const c=document.getElementById('fsClose');if(c)c.click();});
  let wTimer=0;function say(t,bad){word.textContent=T(t);word.classList.toggle('bad',!!bad);word.classList.remove('go');burst.classList.remove('go');void word.offsetWidth;word.classList.add('go');if(!bad)burst.classList.add('go');clearTimeout(wTimer);wTimer=setTimeout(()=>word.classList.remove('go'),1150);
    try{if(!bad){const AC=window.__f3ac||(window.__f3ac=new (window.AudioContext||window.webkitAudioContext)()),t=AC.currentTime;[880,1320].forEach((f,i)=>{const o=AC.createOscillator(),gn=AC.createGain();o.type='triangle';o.frequency.value=f;gn.gain.setValueAtTime(.06,t+i*.07);gn.gain.exponentialRampToValueAtTime(.001,t+i*.07+.25);o.connect(gn);gn.connect(AC.destination);o.start(t+i*.07);o.stop(t+i*.07+.3);});}}catch(e){}}
  const rate=v=>v<.35?'Perfect':v<.72?'Great':'Good';
  /* rate each tap: look at the state before and after fishing 2's own tick */
  const _ft=fishTick;fishTick=function(dt){const g=fishG;const b=g&&{m2:g.m2,hits:g.hits,miss:g.miss,nx:g.nx,zc:g.zc,zone:g.zone,t2:g.t2,win:g.win,fl:g.flash,msg:g.msg};
    const r=_ft.apply(this,arguments);try{const a=fishG;if(a&&b&&a===g){
      if(b.m2==='bite'&&a.m2!=='bite'){const nmT=(document.getElementById('fsName')||{}).textContent||'';if(a.m2==='fight'||/^(Caught|Oops)/.test(nmT))say(rate((b.t2+dt)/b.win));else say('Too slow',true);}
      else if(a.hits>b.hits)say(rate(Math.abs(b.nx-b.zc)/(b.zone/2)));
      else if(a.miss>b.miss)say('Miss',true);
      else if(b.m2==='wait'&&a.flash>.9&&b.fl<=.9&&/Not yet/.test(a.msg))say('Too soon',true);}}catch(e){}return r;};
  /* Kip casts: rod, line and a red-white float that flies out, dips under and bobs back up (Paul, 21 Dec 2026: 'เอาวงออก ใส่ฉากให้ kip โยนเบ็ดลงน้ำ มีเบ็ดจุ่มน้ำแล้วลอยขึ้นมา') */
  let rig=null,ringP=null;const splashes=[];
  function waterDir(){let best=null,bd=1e9;const L=(x,z)=>{try{return IBMAP&&IBMAP.landD?IBMAP.landD(x,z):landD(x,z);}catch(e){try{return landD(x,z);}catch(e2){return 0;}}};
    for(let i=0;i<12;i++){const a=i/12*6.283,x=player.x+Math.cos(a)*3.6,z=player.z+Math.sin(a)*3.6,d=L(x,z);if(d<bd){bd=d;best=[Math.cos(a),Math.sin(a)];}}return best||[0,1];}
  /* the way Kip faces (his Anime model's yaw; forward = +z in the scene's own space), so he casts straight ahead (Paul, 21 Dec 2026) */
  function kipDir(){try{const a=window.__ANIME&&__ANIME.list.find(a=>a.id==='kip');if(a&&a.C&&a.C.root){const e=a.src&&a.src.__toon,y=e&&typeof e.yawT==='number'?e.yawT:a.C.root.rotation.y;return [Math.sin(y),Math.cos(y)];}}catch(e){}return waterDir();}
  /* turn Kip to face the sea when he starts fishing (Paul, 21 Dec 2026: 'ให้ Kip หันหน้าออกทะเลเองตอนเริ่มตกปลา') */
  function seaDir(){const L=(x,z)=>{try{return IBMAP&&IBMAP.landD?IBMAP.landD(x,z):landD(x,z);}catch(e){try{return landD(x,z);}catch(e2){return 0;}}};
    let best=null,bs=1e9;for(let i=0;i<24;i++){const a=i/24*6.283,c=Math.sin(a),s=Math.cos(a);let sc=0;for(const r of [3,6,9])sc+=L(player.x+c*r,player.z+s*r);if(sc<bs){bs=sc;best=[c,s];}}return best;}
  function faceKip(d){try{const a=window.__ANIME&&__ANIME.list.find(a=>a.id==='kip');if(!a)return;const e=a.src.__toon,u=a.src.userData;if(e)e.yawT=Math.atan2(d[0],d[1]);if(u){u.wx=d[0]*.05;u.wz=d[1]*.05;}}catch(e){}}
  const CAST=9;/* metres in front of Kip (Paul: 8-10 m) */
  const M=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,depthTest:false,depthWrite:false,transparent:true},o||{}));
  function makeRig(){const g=new THREE.Group();
    const rod=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.018,.035,1.9,6),M(0x6b4423));pole.position.y=.95;rod.add(pole);
    const grip=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.35,8),M(0x2f2a26));grip.position.y=.18;rod.add(grip);
    const reel=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.06,10),M(0xc9c3b6));reel.rotation.z=Math.PI/2;reel.position.set(.06,.42,0);rod.add(reel);
    const tip=new THREE.Object3D();tip.position.y=1.9;rod.add(tip);g.add(rod);
    const fl=new THREE.Group();const top=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8,0,6.283,0,Math.PI/2),M(0xe63b2e));const bot=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8,0,6.283,Math.PI/2,Math.PI/2),M(0xfafafa));
    const stick=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.16,5),M(0xe63b2e));stick.position.y=.16;fl.add(top,bot,stick);g.add(fl);
    const N=24,lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));const line=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf4f1e8,transparent:true,opacity:.8,depthTest:false,depthWrite:false}));line.frustumCulled=false;g.add(line);
    g.traverse(o=>{o.renderOrder=50;o.frustumCulled=false;});return {g,rod,tip,fl,line,N};}
  function splash(x,y,z,big){const m=new THREE.Mesh(new THREE.RingGeometry(.12,.17,28),M(0xffffff,{opacity:.85,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.01,z);m.renderOrder=49;scene.add(m);splashes.push({m,t:0,big:big?1.8:1});}
  const v1=new THREE.Vector3(),v2=new THREE.Vector3();
  function placeRig(){const g=fishG;if(!g){hideRig();return;}
    if(!rig){rig=makeRig();scene.add(rig.g);}
    const now=performance.now()/1000;
    if(ringP&&ringP.g===g&&ringP.lastM==='done'&&g.m2==='wait')ringP=null;/* Cast again on the same spot */
    if(!ringP||ringP.g!==g){let d;if(zoneOf(player.x)==='island'){d=seaDir()||kipDir();faceKip(d);}else d=kipDir();const R=CAST;ringP={g,d,x:player.x+d[0]*R,z:player.z+d[1]*R,t0:now,landed:false,popT:0};}
    let wy=.06;try{const py=player.mesh.position.y;wy=Math.min(py-.25,.08);if(zoneOf(player.x)!=='island')wy=py-.45;}catch(e){}
    const P=ringP,d=P.d,t=now-P.t0,px=player.x,pz=player.z;let py=0;try{py=player.mesh.position.y;}catch(e){}
    /* rod: held at Kip's side, swung back then forward to cast, raised on a bite, bending in a fight */
    const CB=.35,CF=.3;let lean;if(t<CB)lean=-.9*(t/CB);else if(t<CB+CF)lean=-.9+1.9*((t-CB)/CF);else lean=1-Math.min(1,(t-CB-CF)/.4)*.25;
    if(g.m2==='bite')lean=.35;else if(g.m2==='fight')lean=.2+Math.sin(now*14)*.12;else if(g.m2==='done')lean=.3;
    rig.rod.position.set(px+d[0]*.35,py+.45,pz+d[1]*.35);
    rig.rod.rotation.set(0,0,0);rig.rod.rotateOnWorldAxis(v1.set(-d[1],0,d[0]).normalize(),lean);
    rig.rod.updateMatrixWorld(true);rig.tip.getWorldPosition(v2);if(rig.g.parent)rig.g.parent.worldToLocal(v2);
    /* float: flies along an arc from the rod tip, splashes in, dips under, pops back up, then bobs */
    const FLY=.85,ts=t-CB-CF,fx=P.x,fz=P.z;let fy,tx=fx,tz=fz;P.lastM=g.m2;
    if(ts<FLY+.5&&g.m2==='wait')g.t2=0;/* no nibble or bite before the float has landed */
    if(ts<0){tx=v2.x;tz=v2.z;fy=v2.y-.25;}
    else if(ts<FLY){const k=ts/FLY;tx=v2.x+(fx-v2.x)*k;tz=v2.z+(fz-v2.z)*k;fy=v2.y+(wy-v2.y)*k+Math.sin(k*Math.PI)*2.6;}
    else{if(!P.landed){P.landed=true;splash(fx,wy,fz,1);try{plop&&0;}catch(e){}}const k=ts-FLY;
      fy=wy+.02-(k<.25?Math.sin(k/.25*Math.PI)*.22:0)+(k>=.25&&k<.7?Math.sin((k-.25)/.45*Math.PI)*.07:0);
      if(g.m2==='wait')fy+=Math.sin(now*3)*.02-(g.nibT>0?.08:0);
      else if(g.m2==='bite'){if(!P.bit){P.bit=1;splash(fx,wy,fz,1);}fy=wy-.2;}
      else if(g.m2==='fight'){fy=wy-.12+Math.sin(now*9)*.05;tx=fx+Math.sin(now*3.1)*.35;tz=fz+Math.cos(now*2.3)*.25;}
      else if(g.m2==='done'){if(!P.up){P.up=now;splash(fx,wy,fz,0);}fy=wy+.02+Math.sin(now*3)*.02;}
      if(g.m2!=='bite')P.bit=0;}
    rig.fl.position.set(tx,fy,tz);const under=fy<wy-.1;rig.fl.children.forEach(m=>m.material.opacity=under?.35:1);
    /* line from the tip to the float, sagging a little */
    const a=rig.line.geometry.attributes.position,N=rig.N,sag=ts<FLY?.05:(g.m2==='fight'?.02:.35);
    for(let i=0;i<N;i++){const k=i/(N-1);a.setXYZ(i,v2.x+(tx-v2.x)*k,v2.y+(fy+.12-v2.y)*k-Math.sin(k*Math.PI)*sag,v2.z+(tz-v2.z)*k);}a.needsUpdate=true;
    rig.g.visible=true;
    for(let i=splashes.length-1;i>=0;i--){const s=splashes[i];s.t+=1/60;const r=1+s.t*4*s.big;s.m.scale.set(r,r,r);s.m.material.opacity=Math.max(0,.85-s.t*1.1);if(s.t>.8){scene.remove(s.m);s.m.geometry.dispose();s.m.material.dispose();splashes.splice(i,1);}}
    /* name + stars above the float */
    const v=v1.set(tx,wy+.55,tz);if(rig.g.parent)rig.g.parent.localToWorld(v);v.project(camera);lbl.style.left=((v.x+1)/2*innerWidth)+'px';lbl.style.top=((1-v.y)/2*innerHeight)+'px';{const r=Math.max(1,Math.min(5,(g.f&&g.f.r)||1));let n=(g.spot&&g.spot.name)||'Fishing spot';try{if(typeof tr==='function')n=tr(n);}catch(e){}const key=n+r;if(lbl.__k!==key){lbl.__k=key;lbl.innerHTML='';const s1=document.createElement('span');s1.textContent=n;const st=document.createElement('b');st.className='st';st.textContent='★'.repeat(r)+'☆'.repeat(5-r);lbl.append(s1,st);}}lbl.style.display=(v.z<1&&ts>FLY)?'block':'none';}
  function hideRig(){if(rig)rig.g.visible=false;lbl.style.display='none';}
  /* the gauge */
  const A0=Math.PI*1.13,AS=Math.PI*.74,ang=v=>A0+v*AS,CXp=440,CYp=300,RR=250;
  function arc(v0,v1,col,w){cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();cx.arc(CXp,CYp,RR,ang(v0),ang(v1));cx.stroke();}
  function draw(){const g=fishG;cx.clearRect(0,0,cv.width,cv.height);if(!g)return;const T=performance.now()/1000;cx.lineCap='butt';
    /* frame: dark track with a thin gold rim and end caps */
    arc(0,1,'rgba(10,18,34,.78)',44);arc(0,1,'rgba(240,200,120,.85)',2);cx.save();cx.globalAlpha=.9;[0,1].forEach(v=>{const a=ang(v);cx.fillStyle='#e8b85a';cx.beginPath();cx.arc(CXp+Math.cos(a)*RR,CYp+Math.sin(a)*RR,9,0,6.283);cx.fill();});cx.restore();
    if(g.m2==='wait'){const k=.5+.5*Math.sin(T*2.4);arc(0,1,'rgba(90,160,220,'+(.25+.2*k)+')',30);
      const a=ang(.5),fx=CXp+Math.cos(a)*RR,fy=CYp+Math.sin(a)*RR+Math.sin(T*3)*4;cx.fillStyle='#f4f2ea';cx.beginPath();cx.arc(fx,fy,13,Math.PI,0);cx.fill();cx.fillStyle='#e0434f';cx.beginPath();cx.arc(fx,fy,13,0,Math.PI);cx.fill();}
    else if(g.m2==='bite'){const k=Math.max(0,1-g.t2/g.win);const gr=cx.createLinearGradient(CXp-RR,0,CXp+RR,0);gr.addColorStop(0,'#ffe9a0');gr.addColorStop(1,'#f0a030');arc(0,k,gr,30);
      cx.font='bold 120px Georgia,serif';cx.textAlign='center';cx.fillStyle='#ffd34d';cx.strokeStyle='#5a3a10';cx.lineWidth=8;const s=1+.08*Math.sin(T*20);cx.save();cx.translate(CXp,CYp-120);cx.scale(s,s);cx.strokeText('!',0,40);cx.fillText('!',0,40);cx.restore();}
    else if(g.m2==='fight'){arc(0,1,'rgba(214,92,70,.75)',30);const z0=Math.max(0,g.zc-g.zone/2),z1=Math.min(1,g.zc+g.zone/2);
      arc(z0,z1,'rgba(150,220,110,.95)',30);arc(Math.max(0,g.zc-g.zone/4),Math.min(1,g.zc+g.zone/4),'rgba(255,215,110,.95)',30);
      const a=ang(g.nx);cx.strokeStyle='#fff';cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(CXp+Math.cos(a)*(RR-34),CYp+Math.sin(a)*(RR-34));cx.lineTo(CXp+Math.cos(a)*(RR+30),CYp+Math.sin(a)*(RR+30));cx.stroke();
      cx.fillStyle='#ffd56a';cx.beginPath();cx.moveTo(CXp+Math.cos(a)*(RR+40),CYp+Math.sin(a)*(RR+40));cx.lineTo(CXp+Math.cos(a-.03)*(RR+60),CYp+Math.sin(a-.03)*(RR+60));cx.lineTo(CXp+Math.cos(a+.03)*(RR+60),CYp+Math.sin(a+.03)*(RR+60));cx.fill();
      for(let i=0;i<g.need;i++){const x=CXp-(g.need-1)*26+i*52;cx.fillStyle=i<g.hits?'#ffd34d':'rgba(255,255,255,.3)';cx.strokeStyle='#5a3a10';cx.lineWidth=3;cx.beginPath();cx.arc(x,CYp-60,15,0,6.283);cx.fill();cx.stroke();}
      for(let i=0;i<2;i++){cx.fillStyle=i<g.miss?'#e8735a':'rgba(255,255,255,.22)';cx.fillRect(CXp-22+i*26,CYp-20,18,26);}}
    /* centre medal with the round count */
    cx.fillStyle='rgba(10,18,34,.85)';cx.beginPath();cx.arc(CXp,CYp,26,0,6.283);cx.fill();cx.strokeStyle='#e8b85a';cx.lineWidth=3;cx.stroke();cx.fillStyle='#ffd56a';cx.font='bold 26px Kanit,system-ui';cx.textAlign='center';cx.fillText(g.m2==='fight'?String(g.hits+1):'1',CXp,CYp+9);}
  function texts(){const g=fishG;if(!g)return;const n=document.getElementById('fsName'),h=document.getElementById('fsHint');
    nm.textContent=n?n.textContent:'';let t='';if(g.m2==='wait')t=T('Watch the float, tap when it dips right under');else if(g.m2==='bite')t=TN('Countdown: # seconds · tap now!',Math.max(0,g.win-g.t2).toFixed(1));else if(g.m2==='fight')t=TN('Tap when the needle is in the gold · #/# · misses #/2',g.hits,g.need,g.miss);else t=h?h.textContent:'';
    hint.textContent=t;bAgain.style.display=g.again?'':'none';
    const caught=g.m2==='done'&&/^(Caught|Oops)/.test(n?n.textContent:'');cat.classList.toggle('on',caught);
    if(caught){const f=g.f||{};cat.querySelector('span').innerHTML=(f.name||'')+(f.r?' <i>'+'★'.repeat(Math.min(5,f.r))+'</i>':'');cat.querySelector('b').textContent=T(f.junk?'Oops!':'Caught!');}}
  (function loop(){requestAnimationFrame(loop);const on=typeof overlay!=='undefined'&&overlay==='fish'&&!!fishG;document.body.classList.toggle('fish3',on);
    if(!on){hideRig();cat.classList.remove('on');ringP=null;return;}
    try{draw();texts();placeRig();}catch(e){}})();
  F.say=say;F.draw=draw;F.qa=()=>({rig:rig&&{fl:rig.fl.position.toArray(),rod:rig.rod.position.toArray(),vis:rig.g.visible,par:rig.g.parent&&rig.g.parent.type},P:ringP&&{x:ringP.x,z:ringP.z,d:ringP.d},px:player.x,pz:player.z});
  return F;})();
window.__FISH3=FISH3;
