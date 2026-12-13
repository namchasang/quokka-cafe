// ---------- Brick Town haul job (Paul, 12 Dec 2026: 'mining town เพิ่ม mini game เช่น ขับรถ dump truck ขนดินไปส่งที่โรงงาน หรือขับรถตักดินใส่ในกระบะของรถ truck') ----------
// Look Lab ?haul (HAUL_LIVE=false until Paul approves; ?brick&haul drops Kip in Brick Town). One job in two parts, driven with the normal
// walk stick / WASD like the camp quad bike:
//  1. Loader: Kip drives a yellow front loader to the clay stockpile by the pit mouth, scoops (bucket fills), drives to the parked dump
//     truck and tips into its tray. Three scoops fill the truck.
//  2. Dump truck: Kip climbs into the full truck and drives it along the haul road to the clay hopper at the brickworks, then tips it.
// The clock runs from the first scoop: under 75 s = 3 stars, under 120 s = 2, else 1. Pay: coins rw(15 + 10 per star) and
// 2 + 2 per star bricks (shared brick stock). 3 loads a real day (RDAY). Kip can stop the job any time; leaving Brick Town stops it.
var HAUL_LIVE=true;/* live with the Brick Town quests: Big Mick's daily haul shift (Paul, 12 Dec 2026) */
const HAUL={on:(HAUL_LIVE||/[?&#]haul\b/.test(location.search+location.hash))&&!/[?&#]nohaul\b/.test(location.search+location.hash),
  built:false,mode:null,scoops:0,bucket:false,t0:0,v:{}};window.__HAUL=HAUL;
if(HAUL.on)(()=>{
  const LOADS=3,NEED=3;
  const B2=()=>window.__BRICK2||null;
  const inBrk=()=>{try{return zoneOf(player.x)==='brk'&&!!B2();}catch(e){return false;}};
  const W=(lx,lz)=>{const b=B2();return[b.CX+lx,b.CZ+lz];};
  const walk=(x,z)=>{try{return B2().K.walk(x,z);}catch(e){return true;}};
  const clear=(x,z,r)=>{if(!walk(x,z))return false;for(let a=0;a<8;a++){const t=a/8*6.283;if(!walk(x+Math.cos(t)*r,z+Math.sin(t)*r))return false;}return true;};
  function freeSpot(lx,lz,r){for(let d=0;d<16;d+=.7)for(let a=0;a<20;a++){const t=a/20*6.283,[x,z]=W(lx+Math.cos(t)*d,lz+Math.sin(t)*d);if(clear(x,z,r))return[x,z];}return W(lx,lz);}
  const H=()=>{S.haul=S.haul||{};const h=S.haul,d=RDAY();if(h.day!==d){h.day=d;h.n=0;}return h;};
  const left=()=>LOADS-(H().n||0);
  /* ---- models (toon, facing +z) ---- */
  const grad=(()=>{const d=new Uint8Array([96,96,96,255,176,176,176,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:grad}));
  const INK=new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide});
  const box=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  const wheel=(p,r,w,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,14),M('#2a2a2a'));m.rotation.z=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
  const ink=g=>g.traverse(c=>{if(c.isMesh&&c.material!==INK&&!c.userData.noInk){const e=new THREE.Mesh(c.geometry,INK);e.scale.setScalar(1.04);e.userData.noInk=1;c.add(e);}});
  function mkLoader(){const g=new THREE.Group(),Y='#f2c230';box(g,1.1,.55,1.5,Y,0,.65,-.15);box(g,.9,.75,.8,Y,0,1.3,-.45);box(g,.8,.5,.06,'#3a4a58',0,1.35,-.04);
    box(g,1.0,.3,.5,'#d9a21c',0,.6,-.95);const W=[wheel(g,.38,.28,-.62,.38,.35),wheel(g,.38,.28,.62,.38,.35),wheel(g,.38,.28,-.62,.38,-.6),wheel(g,.38,.28,.62,.38,-.6)];
    const arm=new THREE.Group();arm.position.set(0,.9,.25);g.add(arm);box(arm,.12,.12,1.2,'#e0ac1c',-.42,0,.55);box(arm,.12,.12,1.2,'#e0ac1c',.42,0,.55);
    const bk=new THREE.Group();bk.position.set(0,0,1.15);arm.add(bk);box(bk,1.25,.5,.12,'#8f969b',0,0,.18);box(bk,1.25,.1,.5,'#8f969b',0,-.25,0);
    const dirt=new THREE.Mesh(new THREE.SphereGeometry(.38,10,6),M('#a8643c'));dirt.scale.set(1.4,.55,.9);dirt.position.set(0,-.1,.02);dirt.visible=false;bk.add(dirt);
    ink(g);g.traverse(o=>o.__pxSkip=1);return{g,arm,bk,dirt,W,h:0,x:0,z:0,spin:0,lift:0};}
  function mkTruck(){const g=new THREE.Group(),Y='#f2c230';box(g,1.3,.55,2.6,Y,0,.65,-.1);box(g,1.25,.9,.85,Y,0,1.25,1.0);box(g,1.1,.42,.06,'#3a4a58',0,1.45,1.43);
    const W=[wheel(g,.42,.3,-.7,.42,.95),wheel(g,.42,.3,.7,.42,.95),wheel(g,.42,.3,-.7,.42,-.75),wheel(g,.42,.3,.7,.42,-.75)];
    const tr=new THREE.Group();tr.position.set(0,.95,-1.35);g.add(tr);/* hinge at the back */
    box(tr,1.35,.1,1.9,'#e0ac1c',0,0,.95);box(tr,.08,.55,1.9,'#e0ac1c',-.66,.27,.95);box(tr,.08,.55,1.9,'#e0ac1c',.66,.27,.95);box(tr,1.35,.6,.08,'#e0ac1c',0,.3,1.88);
    const load=[];for(let i=0;i<NEED;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.45,10,6),M('#a8643c'));m.scale.set(1.35,.5,1);m.position.set(0,.22,.45+i*.55);m.visible=false;tr.add(m);load.push(m);}
    ink(g);g.traverse(o=>o.__pxSkip=1);return{g,tr,load,W,h:0,x:0,z:0,spin:0,tip:0};}
  function mkPile(){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.5,14),M('#a8643c'));c.position.y=.7;c.castShadow=c.receiveShadow=true;g.add(c);
    const c2=new THREE.Mesh(new THREE.ConeGeometry(1.2,.9,12),M('#b8744a'));c2.position.set(1.4,.4,.6);g.add(c2);ink(g);g.traverse(o=>o.__pxSkip=1);return g;}
  function mkHopper(){const g=new THREE.Group();[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]].forEach(([x,z])=>box(g,.14,1.6,.14,'#4f565b',x,.8,z));
    const f=new THREE.Mesh(new THREE.CylinderGeometry(1.3,.45,1.1,4,1,true),new THREE.MeshToonMaterial({color:new THREE.Color('#8f969b'),gradientMap:grad,side:THREE.DoubleSide}));f.rotation.y=Math.PI/4;f.position.y=2.1;g.add(f);
    const cv=new THREE.Mesh(new THREE.BoxGeometry(.6,.2,4.5),M('#6d747a'));cv.position.set(0,1.3,-2.6);cv.rotation.x=-.25;g.add(cv);
    const sc=document.createElement('canvas');sc.width=128;sc.height=48;const x=sc.getContext('2d');x.fillStyle='#f3e6cf';x.fillRect(0,0,128,48);x.fillStyle='#7c3a24';x.font='bold 26px sans-serif';x.textAlign='center';x.fillText('CLAY IN',64,33);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.45),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));sg.position.set(0,1.1,.8);g.add(sg);
    ink(g);g.traverse(o=>o.__pxSkip=1);return g;}
  /* ---- placing (first time in Brick Town) ---- */
  function build(){if(HAUL.built||!inBrk())return;const b=B2(),P=b.PIT;HAUL.built=true;
    const mx=P.mouth[0],mz=P.mouth[1];
    const pile=freeSpot(mx+5,mz-6,2.6),park=freeSpot(mx+2,mz+5,1.8),ld=freeSpot(mx+7,mz+1,1.5),hop=freeSpot(6,22,2.2);
    HAUL.pile=pile;HAUL.park=park;HAUL.ldHome=ld;HAUL.hop=hop;
    const G=new THREE.Group();scene.add(G);HAUL.G=G;
    const pg=mkPile();pg.position.set(pile[0],groundY(pile[0],pile[1]),pile[1]);G.add(pg);
    const hg=mkHopper();hg.position.set(hop[0],groundY(hop[0],hop[1]),hop[1]);G.add(hg);
    HAUL.L=mkLoader();G.add(HAUL.L.g);HAUL.T=mkTruck();G.add(HAUL.T.g);reset();}
  function sitV(v){v.g.position.set(v.x,groundY(v.x,v.z),v.z);v.g.rotation.y=v.h;}
  function reset(){const L=HAUL.L,T=HAUL.T;L.x=HAUL.ldHome[0];L.z=HAUL.ldHome[1];L.h=-.8;T.x=HAUL.park[0];T.z=HAUL.park[1];T.h=1.2;
    HAUL.scoops=0;HAUL.bucket=false;L.dirt.visible=false;T.load.forEach(m=>m.visible=false);T.tr.rotation.x=0;L.lift=0;sitV(L);sitV(T);}
  /* ---- driving ---- */
  const veh=()=>HAUL.mode==='load'?HAUL.L:HAUL.mode==='haul'?HAUL.T:null;
  function enter(mode){const v=mode==='load'?HAUL.L:HAUL.T;HAUL.mode=mode;player.x=v.x;player.z=v.z;player.carry=null;try{updateCamera(0,true);}catch(e){}}
  function out(){const v=veh();HAUL.mode=null;player.bike=false;try{player.blob.visible=true;}catch(e){}
    if(v){const p=freeNear(v.x+Math.cos(v.h)*1.6,v.z-Math.sin(v.h)*1.6);player.x=p[0];player.z=p[1];}}
  const _up=updatePlayer;updatePlayer=function(dt){const v=veh();if(!v)return _up.apply(this,arguments);
    const px=player.x,pz=player.z;player.bike=true;const r=_up.apply(this,arguments);const dx=player.x-px,dz=player.z-pz,d=Math.hypot(dx,dz);
    if(d>1e-4){const t=Math.atan2(dx,dz);let a=t-v.h;a=Math.atan2(Math.sin(a),Math.cos(a));v.h+=a*Math.min(1,dt*6);v.spin+=d/.4;}
    v.x=player.x;v.z=player.z;sitV(v);v.W.forEach(w=>w.rotation.x=v.spin);
    const gy=groundY(player.x,player.z);try{player.mesh.position.y=gy+(HAUL.mode==='haul'?1.05:.95);player.blob.visible=false;}catch(e){}return r;};
  /* ---- the job ---- */
  const nearV=(o,r)=>Math.hypot(player.x-o[0],player.z-o[1])<r;
  function anim(fn,dur,done){const t0=performance.now();const f=()=>{const k=Math.min(1,(performance.now()-t0)/dur);fn(k);if(k<1)requestAnimationFrame(f);else if(done)done();};requestAnimationFrame(f);}
  function start(){if(!(S.brick&&S.brick.metMick)){say([{who:'Big Mick',text:'Oi, who’s that climbing on my loader? Come and have a yarn first, mate. Big Mick, haul boss. I’m right here.'}]);return;}if(left()<=0){say([{who:'Big Mick',text:'Three loads, mate, that’s a full shift. The kilns are stuffed. Same time tomorrow!'}]);return;}
    say([{who:'Big Mick',text:'Right, shift’s on! Take the loader, scoop clay off the stockpile and fill the dump truck: three buckets. Then drive the truck down the haul road to the hopper at the brickworks. Quick work earns more!'}],()=>{reset();HAUL.t0=0;enter('load');toast('🚜 Drive to the clay pile and scoop',3);});}
  function scoop(){const L=HAUL.L;if(!HAUL.t0)HAUL.t0=performance.now();anim(k=>{L.arm.rotation.x=Math.sin(k*Math.PI)*.35;},700,()=>{HAUL.bucket=true;L.dirt.visible=true;anim(k=>{L.arm.rotation.x=-.5*k;},400);toast('Bucket full! Drive to the truck',2);});}
  function tipIn(){const L=HAUL.L,T=HAUL.T;anim(k=>{L.bk.rotation.x=Math.sin(k*Math.PI)*1.1;},800,()=>{L.dirt.visible=false;HAUL.bucket=false;T.load[HAUL.scoops].visible=true;HAUL.scoops++;
    anim(k=>{L.arm.rotation.x=-.5*(1-k);},400);popText(HAUL.scoops+' / '+NEED,{x:T.x,y:2.2,z:T.z});if(HAUL.scoops>=NEED)toast('Truck full! Climb into the dump truck',2.6);});}
  function toTruck(){const L=HAUL.L;L.x=player.x;L.z=player.z;out();setTimeout(()=>{enter('haul');toast('🚚 Follow the haul road to the brickworks hopper',3);},50);}
  function dump(){const T=HAUL.T;const secs=(performance.now()-HAUL.t0)/1000;const st=secs<75?3:secs<120?2:1;
    anim(k=>{T.tr.rotation.x=-Math.sin(Math.min(1,k*1.6)*Math.PI/2)*.9*(k<.8?1:(1-k)/.2);if(k>.45)T.load.forEach(m=>m.visible=false);},1800,()=>{T.tr.rotation.x=0;
      const h=H();h.n=(h.n||0)+1;h.best=Math.max(h.best||0,st);if(st>=2)h.good=(h.good||0)+1;h.total=(h.total||0)+1;const pay=rw(15+10*st),br=2+2*st;S.coins+=pay;S.earned=(S.earned||0)+pay;
      try{window.__BRICKQ&&__BRICKQ.addBricks&&__BRICKQ.addBricks(br);}catch(e){}save();out();
      say([{who:'Big Mick',text:'⭐'.repeat(st)+' '+Math.round(secs)+' seconds! Good clean load, Kip. '+(st===3?'Fastest shift on the field!':st===2?'Not bad at all.':'Steady wins the day.')},
        {who:'',text:'+'+pay+' coins · +'+br+' 🧱 · '+left()+' loads left today'}],()=>{reset();});});}
  function stop(){out();reset();toast('Job stopped. The loader is back at the pit.',2);}
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!inBrk()){if(HAUL.mode){HAUL.mode=null;player.bike=false;}return T;}build();if(!HAUL.built)return T;
      const v=veh();if(v){const J=[];
        if(HAUL.mode==='load'){if(!HAUL.bucket&&HAUL.scoops<NEED&&nearV(HAUL.pile,3.6))J.push({x:HAUL.pile[0],z:HAUL.pile[1],r:3.8,label:'🪣 Scoop clay',act:scoop});
          const tp=[HAUL.T.x,HAUL.T.z];if(HAUL.bucket&&nearV(tp,3))J.push({x:tp[0],z:tp[1],r:3.2,label:'⤵ Tip into the truck ('+(HAUL.scoops+1)+'/'+NEED+')',act:tipIn});
          if(HAUL.scoops>=NEED&&nearV(tp,3.4))J.push({x:tp[0],z:tp[1],r:3.6,label:'🚚 Climb into the dump truck',act:toTruck});}
        else if(nearV(HAUL.hop,3.4))J.push({x:HAUL.hop[0],z:HAUL.hop[1],r:3.6,label:'⬇ Tip the clay into the hopper',act:dump});
        if(!J.length)J.push({x:player.x,z:player.z,r:3,label:'✋ Stop the haul job',act:stop});return J;}
      T.push({x:HAUL.L.x,z:HAUL.L.z,r:2.2,label:'🚜 Big Mick’s haul shift · '+left()+' loads left today',act:start});}catch(e){console.warn('haul',e);}return T;};
  /* guidance: the quest pin points at the next thing to do while driving */
  const _qt=questTarget;questTarget=function(){if(HAUL.mode&&HAUL.built){if(HAUL.mode==='haul')return{x:HAUL.hop[0],z:HAUL.hop[1],label:'Clay hopper'};
      if(HAUL.scoops>=NEED||HAUL.bucket)return{x:HAUL.T.x,z:HAUL.T.z,label:'Dump truck'};return{x:HAUL.pile[0],z:HAUL.pile[1],label:'Clay pile'};}return _qt.apply(this,arguments);};
  setInterval(()=>{try{if(HAUL.mode&&!inBrk()){HAUL.mode=null;player.bike=false;try{reset();}catch(e){}}}catch(e){}},1000);
  Object.assign(HAUL,{build,start,scoop,tipIn,toTruck,dump,stop,reset,left});
})();
