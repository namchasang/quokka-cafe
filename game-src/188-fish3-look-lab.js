/* ===== Fishing 3: on-screen gauge (Paul, 21 Dec 2026: 'ตกปลา' from his reference pictures; Look Lab) =====
   Look Lab: ?fish3 (remembered qc-fish3 until ?nofish3). FISH3_LIVE=false. window.__FISH3
   Same rules as fishing 2 (part 188-fish2: wait for the bite, tap, rare fish fight with a needle). Only the look changes:
   the fishing card is hidden and the game stays on screen; a glowing ring with the spot's name and 1-5 stars (fish rarity) lies on the water in front of Kip,
   and a curved gauge sits at the bottom: while waiting it breathes, on a bite a gold timer drains along the arc ('Tap now!'),
   in a fight a needle sweeps the arc and the gold zone is the target. Every tap is rated with a big brushed word:
   Perfect / Great / Good / Miss / Too soon / Too slow; a catch shows 'Caught!' with the fish and its stars.
   Tap anywhere (or Space) = the old Reel button; 'Cast again' and 'Done' stay as small buttons. */
var FISH3_LIVE=false;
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
  const ui=document.createElement('div');ui.id='f3';ui.innerHTML='<div class="burst"></div><div class="word"></div><div class="catch"><b>Caught!</b><span></span></div>'+
    '<div class="bar"><div class="nm"></div><canvas width="880" height="330"></canvas><div class="hint"></div><div><span class="key">Space</span><span class="key">Tap</span></div></div>'+
    '<div class="btns"><button type="button" class="again">Cast again</button><button type="button" class="ghost done">Done</button></div>';
  document.body.appendChild(ui);const lbl=document.createElement('div');lbl.id='f3lbl';document.body.appendChild(lbl);
  const cv=ui.querySelector('canvas'),cx=cv.getContext('2d'),word=ui.querySelector('.word'),burst=ui.querySelector('.burst'),cat=ui.querySelector('.catch'),nm=ui.querySelector('.nm'),hint=ui.querySelector('.hint'),bAgain=ui.querySelector('.again'),bDone=ui.querySelector('.done');
  const reel=()=>document.getElementById('fsReel');
  /* tap anywhere on the screen = the Reel button */
  ui.addEventListener('pointerdown',e=>{if(e.target.closest('.btns'))return;e.preventDefault();const g=fishG;if(!g)return;if(g.again){again();return;}g.hold=true;});
  ['pointerup','pointercancel','pointerleave'].forEach(n=>ui.addEventListener(n,()=>{if(fishG)fishG.hold=false;}));
  function again(){const r=reel();if(r)r.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));}
  bAgain.addEventListener('click',again);bDone.addEventListener('click',()=>{const c=document.getElementById('fsClose');if(c)c.click();});
  let wTimer=0;function say(t,bad){word.textContent=t;word.classList.toggle('bad',!!bad);word.classList.remove('go');burst.classList.remove('go');void word.offsetWidth;word.classList.add('go');if(!bad)burst.classList.add('go');clearTimeout(wTimer);wTimer=setTimeout(()=>word.classList.remove('go'),1150);
    try{if(!bad){const AC=window.__f3ac||(window.__f3ac=new (window.AudioContext||window.webkitAudioContext)()),t=AC.currentTime;[880,1320].forEach((f,i)=>{const o=AC.createOscillator(),gn=AC.createGain();o.type='triangle';o.frequency.value=f;gn.gain.setValueAtTime(.06,t+i*.07);gn.gain.exponentialRampToValueAtTime(.001,t+i*.07+.25);o.connect(gn);gn.connect(AC.destination);o.start(t+i*.07);o.stop(t+i*.07+.3);});}}catch(e){}}
  const rate=v=>v<.35?'Perfect':v<.72?'Great':'Good';
  /* rate each tap: look at the state before and after fishing 2's own tick */
  const _ft=fishTick;fishTick=function(dt){const g=fishG;const b=g&&{m2:g.m2,hits:g.hits,miss:g.miss,nx:g.nx,zc:g.zc,zone:g.zone,t2:g.t2,win:g.win,fl:g.flash,msg:g.msg};
    const r=_ft.apply(this,arguments);try{const a=fishG;if(a&&b&&a===g){
      if(b.m2==='bite'&&a.m2!=='bite'){const nmT=(document.getElementById('fsName')||{}).textContent||'';if(a.m2==='fight'||/^(Caught|Oops)/.test(nmT))say(rate((b.t2+dt)/b.win));else say('Too slow',true);}
      else if(a.hits>b.hits)say(rate(Math.abs(b.nx-b.zc)/(b.zone/2)));
      else if(a.miss>b.miss)say('Miss',true);
      else if(b.m2==='wait'&&a.flash>.9&&b.fl<=.9&&/Not yet/.test(a.msg))say('Too soon',true);}}catch(e){}return r;};
  /* the ring on the water in front of Kip */
  let ring=null,ringP=null;
  function waterDir(){let best=null,bd=1e9;const L=(x,z)=>{try{return IBMAP&&IBMAP.landD?IBMAP.landD(x,z):landD(x,z);}catch(e){try{return landD(x,z);}catch(e2){return 0;}}};
    for(let i=0;i<12;i++){const a=i/12*6.283,x=player.x+Math.cos(a)*3.6,z=player.z+Math.sin(a)*3.6,d=L(x,z);if(d<bd){bd=d;best=[Math.cos(a),Math.sin(a)];}}return best||[0,1];}
  function makeRing(){const g=new THREE.Group();const m1=new THREE.Mesh(new THREE.RingGeometry(1.25,1.38,64),new THREE.MeshBasicMaterial({color:0x8ff5d8,transparent:true,opacity:.85,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
    const m2=new THREE.Mesh(new THREE.CircleGeometry(1.25,48),new THREE.MeshBasicMaterial({color:0x2fd6c0,transparent:true,opacity:.2,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));
    [m1,m2].forEach(m=>{m.rotation.x=-Math.PI/2;m.renderOrder=50;m.frustumCulled=false;g.add(m);});g.userData.m=[m1,m2];return g;}
  function placeRing(){const g=fishG;if(!g){if(ring)ring.visible=false;lbl.style.display='none';return;}
    if(!ring){ring=makeRing();scene.add(ring);}
    if(!ringP||ringP.g!==g){const d=waterDir();ringP={g,x:player.x+d[0]*3.6,z:player.z+d[1]*3.6};}
    let y=.06;try{const py=player.mesh.position.y;y=Math.min(py-.25,.08);if(zoneOf(player.x)!=='island')y=py-.45;}catch(e){}
    ring.position.set(ringP.x,y,ringP.z);ring.visible=true;const T=performance.now()/1000,p=1+Math.sin(T*2.2)*.04;ring.scale.set(p,p,p*.85);ring.userData.m[0].material.opacity=.55+.3*Math.abs(Math.sin(T*1.6));
    const v=new THREE.Vector3();ring.getWorldPosition(v);v.project(camera);lbl.style.left=((v.x+1)/2*innerWidth)+'px';lbl.style.top=((1-v.y)/2*innerHeight)+'px';{const r=Math.max(1,Math.min(5,(g.f&&g.f.r)||1));let n=(g.spot&&g.spot.name)||'Fishing spot';try{if(typeof tr==='function')n=tr(n);}catch(e){}lbl.innerHTML='';const a=document.createElement('span');a.textContent=n;const st=document.createElement('b');st.className='st';st.textContent='★'.repeat(r)+'☆'.repeat(5-r);lbl.append(a,st);}lbl.style.display=v.z<1?'block':'none';}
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
    nm.textContent=n?n.textContent:'';let t='';if(g.m2==='wait')t='Watch the float, tap when it dips right under';else if(g.m2==='bite')t='Countdown: '+Math.max(0,g.win-g.t2).toFixed(1)+' seconds · tap now!';else if(g.m2==='fight')t='Tap when the needle is in the gold · '+g.hits+'/'+g.need+' · misses '+g.miss+'/2';else t=h?h.textContent:'';
    hint.textContent=t;bAgain.style.display=g.again?'':'none';
    const caught=g.m2==='done'&&/^(Caught|Oops)/.test(n?n.textContent:'');cat.classList.toggle('on',caught);
    if(caught){const f=g.f||{};cat.querySelector('span').innerHTML=(f.name||'')+(f.r?' <i>'+'★'.repeat(Math.min(5,f.r))+'</i>':'');cat.querySelector('b').textContent=f.junk?'Oops!':'Caught!';}}
  (function loop(){requestAnimationFrame(loop);const on=typeof overlay!=='undefined'&&overlay==='fish'&&!!fishG;document.body.classList.toggle('fish3',on);
    if(!on){if(ring)ring.visible=false;lbl.style.display='none';cat.classList.remove('on');ringP=null;return;}
    try{draw();texts();placeRing();}catch(e){}})();
  F.say=say;F.draw=draw;
  return F;})();
window.__FISH3=FISH3;
