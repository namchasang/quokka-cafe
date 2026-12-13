/* ===== Quokka Farm, storybook look (Paul, 14 Dec 2026: 'มุมนี้สามารถทำให้สวยกว่าเดิม ภาพสไตล์เดียวกับในหน้า the shed ได้ไม๊') =====
   Look Lab: ?farmpaint (remembered on the device as qc-farmpaint until ?nofarmpaint). Only while the camera is in the Quokka Farm:
   - a painted sky behind everything (soft gradient + low-poly cartoon clouds, like the painting behind the Quokka Shed room): day, golden hour, night with stars and a moon;
   - storybook light: a warm sun and a bright sky light by day, a soft blue moonlit night that still reads (not black), warm lamp light over the beds after dark;
   - fog in the painting's horizon colour, so the far sea and hills melt into the sky like a painting;
   - post grade `paint` (part 010): lifted shadows, richer colour, warm highlights, a lighter vignette. window.__FPAINT */
var FARMPAINT_LIVE=false;
const FPAINT=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nofarmpaint\b/.test(q))localStorage.removeItem('qc-farmpaint');else if(/[?&#]farmpaint\b/.test(q))localStorage.setItem('qc-farmpaint','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-farmpaint')==='1';}catch(e){}
  return{on:(FARMPAINT_LIVE&&!/[?&#]nofarmpaint\b/.test(q))||lab};})();
window.__FPAINT=FPAINT;
if(FPAINT.on&&typeof FARM!=='undefined'&&FARM.on)(function(){
  const k='farm';
  /* ---- the painted sky: three canvases, picked by the hour ---- */
  const LOOK={
    day:{top:'#6fb3e6',mid:'#a9d6f2',hor:'#eaf3ee',cloud:['#ffffff','#e7eef6','#c9d6e6'],fog:'#d9ebee',sun:'#fff3dc',sunI:.9,sky:'#d6ecff',gnd:'#8f9a5e',hemiI:.62,lamp:0},
    gold:{top:'#7a8fc8',mid:'#e8b49a',hor:'#ffe2b0',cloud:['#fff1dd','#f6c9a6','#d99a8c'],fog:'#f3cfa8',sun:'#ffc48a',sunI:.75,sky:'#ffd9b8',gnd:'#7a6450',hemiI:.6,lamp:.35},
    night:{top:'#1b2a5a',mid:'#2f4a86',hor:'#5f7fb0',cloud:['#8ea4cf','#6f86b6','#52679a'],fog:'#4a6596',sun:'#9fb4ff',sunI:.28,sky:'#6f88c8',gnd:'#2c3550',hemiI:.5,lamp:1}};
  function paint(L,night){const W=1600,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,L.top);gr.addColorStop(.55,L.mid);gr.addColorStop(.92,L.hor);gr.addColorStop(1,L.hor);g.fillStyle=gr;g.fillRect(0,0,W,H);
    let s=7;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
    if(night){for(let i=0;i<260;i++){const x=rnd()*W,y=rnd()*H*.62,r=rnd()<.08?1.8:rnd()*1.1+.3;g.globalAlpha=.35+rnd()*.6;g.fillStyle='#fffbe8';g.beginPath();g.arc(x,y,r,0,7);g.fill();}
      g.globalAlpha=1;const mx=W*.78,my=H*.2,mg=g.createRadialGradient(mx,my,10,mx,my,170);mg.addColorStop(0,'rgba(255,248,220,.55)');mg.addColorStop(1,'rgba(255,248,220,0)');g.fillStyle=mg;g.fillRect(mx-180,my-180,360,360);
      g.fillStyle='#fff6d8';g.beginPath();g.arc(mx,my,34,0,7);g.fill();g.fillStyle=L.mid;g.globalAlpha=.9;g.beginPath();g.arc(mx+14,my-8,30,0,7);g.fill();g.globalAlpha=1;}
    else{const sx=W*.8,sy=H*(L===LOOK.gold?.62:.18),sg=g.createRadialGradient(sx,sy,8,sx,sy,260);sg.addColorStop(0,'rgba(255,250,225,.75)');sg.addColorStop(1,'rgba(255,250,225,0)');g.fillStyle=sg;g.fillRect(sx-270,sy-270,540,540);}
    /* low-poly cartoon clouds: clusters of faceted blobs, light tops, shaded bottoms (like the painting behind the shed) */
    const blob=(x,y,r)=>{const n=9;g.beginPath();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*(.86+rnd()*.2);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.82);}g.closePath();};
    const cloud=(cx,cy,w)=>{const parts=[];const n=5+Math.floor(rnd()*4);for(let i=0;i<n;i++){const t=i/(n-1)-.5;parts.push([cx+t*w,cy-Math.cos(t*Math.PI)*w*.16-rnd()*w*.06,w*(.16+rnd()*.12)*(1-Math.abs(t)*.6)]);}
      g.fillStyle=L.cloud[2];parts.forEach(p=>{blob(p[0],p[1]+p[2]*.28,p[2]);g.fill();});
      g.fillStyle=L.cloud[1];parts.forEach(p=>{blob(p[0],p[1]+p[2]*.1,p[2]*.96);g.fill();});
      g.fillStyle=L.cloud[0];parts.forEach(p=>{blob(p[0]-p[2]*.12,p[1]-p[2]*.1,p[2]*.78);g.fill();});
      g.fillStyle=L.cloud[2];g.globalAlpha=.5;g.fillRect(cx-w*.62,cy+w*.08,w*1.24,w*.05);g.globalAlpha=1;};
    [[.14,.2,330],[.46,.12,250],[.66,.3,200],[.9,.16,300],[.3,.42,170],[.06,.5,150]].forEach(c0=>cloud(c0[0]*W,c0[1]*H,c0[2]*(night?.9:1)));
    const t=new THREE.CanvasTexture(c);t.encoding=renderer.outputEncoding===THREE.sRGBEncoding?THREE.sRGBEncoding:THREE.LinearEncoding;return t;}
  const TX={day:paint(LOOK.day,0),gold:paint(LOOK.gold,0),night:paint(LOOK.night,1)};
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:TX.day,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide}));
  bd.renderOrder=-5;bd.frustumCulled=false;bd.visible=false;bd.__pxSkip=1;bd.__islKeep=1;scene.add(bd);FPAINT.sky=bd;
  /* warm lamp light over the beds after dark */
  const lamp=new THREE.PointLight(0xffc98a,0,26,1.6);lamp.position.set(FARM.CX+1,5.5,FARM.CZ+1);scene.add(lamp);FPAINT.lamp=lamp;
  const C=x=>new THREE.Color(x),mixC=(a,b,t)=>C(a).lerp(C(b),t);
  /* which look by the hour: night 20:30-5:00, golden hour 5-7:30 and 17-20:30 blended, day in between */
  function look(){const h=((S&&S.time)||600)/60;let a,b,t;
    if(h<5||h>=20.5)return[LOOK.night,LOOK.night,0,'night'];
    if(h<6){a=LOOK.night;b=LOOK.gold;t=h-5;}else if(h<7.5){a=LOOK.gold;b=LOOK.day;t=(h-6)/1.5;}
    else if(h<17){return[LOOK.day,LOOK.day,0,'day'];}else if(h<18.5){a=LOOK.day;b=LOOK.gold;t=(h-17)/1.5;}else{a=LOOK.gold;b=LOOK.night;t=(h-18.5)/2;}
    return[a,b,t,t<.5?(a===LOOK.day?'day':a===LOOK.gold?'gold':'night'):(b===LOOK.day?'day':b===LOOK.gold?'gold':'night')];}
  let was=false,sky0=null;const wv=new THREE.Vector3(),wp=new THREE.Vector3();
  function pre(){let on=false;try{on=zoneOf(camTarget.x)===k&&overlay!=='title'&&overlay!=='slots';}catch(e){}
    if(!on){if(was){bd.visible=false;lamp.intensity=0;try{post.uniforms.paint.value=0;}catch(e){}try{if(IBMAP&&IBMAP.sky&&sky0!==null){/* sky dome back */}}catch(e){}was=false;}return;}
    was=true;const [A,B,t,name]=look();
    /* the sky */
    const D=150,hh=2*D*Math.tan(camera.fov*Math.PI/360),ww=hh*camera.aspect,ia=1600/900,sc=ww/hh>ia?[ww,ww/ia]:[hh*ia,hh];
    if(bd.material.map!==TX[name]){bd.material.map=TX[name];bd.material.needsUpdate=true;}
    bd.visible=true;/* the scene is mirrored (scale.x -1): place it in world space, then into the scene's space */
    camera.getWorldDirection(wv);wp.copy(camera.position).addScaledVector(wv,D);scene.updateMatrixWorld();bd.position.copy(scene.worldToLocal(wp));bd.up.set(0,1,0);bd.lookAt(camera.position);bd.scale.set(sc[0]*1.04,sc[1]*1.04,1);
    try{if(camera.far<D+20){camera.far=D+40;camera.updateProjectionMatrix();}}catch(e){}
    /* light (a floor under the game's day cycle, never darker than it) */
    try{const wx=typeof wxC!=='undefined'?1-.45*(wxC.rain||0):1;
      sun.color.copy(mixC(A.sun,B.sun,t));sun.intensity=(A.sunI+(B.sunI-A.sunI)*t)*wx;
      hemi.color.copy(mixC(A.sky,B.sky,t));hemi.groundColor.copy(mixC(A.gnd,B.gnd,t));hemi.intensity=(A.hemiI+(B.hemiI-A.hemiI)*t)*wx;
      const f=mixC(A.fog,B.fog,t);scene.fog.color.copy(f);scene.background.copy(f);}catch(e){}
    lamp.intensity=(A.lamp+(B.lamp-A.lamp)*t)*(FPAINT.lampK||.6);
    try{post.uniforms.paint.value=FPAINT.k==null?1:FPAINT.k;}catch(e){}}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){console.warn('farmpaint',e);}};})();
  FPAINT.LOOK=LOOK;FPAINT.look=look;
})();
