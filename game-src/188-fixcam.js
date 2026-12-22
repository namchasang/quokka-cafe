// ---------- Locked camera turn (Paul, 13 Dec 2026: 'ให้ลอคให้หมุนซ้ายได้ 1 ครั้ง หมุนขวาได้ 1 ครั้ง ส่วน GM ไม่ต้องลอค') ----------
// Look Lab ?fixcam (remembered on the device as qc-fixcam, ?nofixcam clears): the camera keeps its home view and can turn
// one 45-degree step left or right of it (⟲ ⟳ buttons, Q/R keys, drag), never further. GM accounts (isGM()) turn freely.
// Only while walking about (no panel open); the Quokka Shed room keeps its own free turn for decorating.
var FIXCAM_LIVE=!/[?&#]nofixcam\b/.test(location.search+location.hash);
(()=>{const Q=location.search+location.hash;try{if(/[?&#]nofixcam\b/.test(Q))localStorage.removeItem('qc-fixcam');else if(/[?&#]fixcam\b/.test(Q))localStorage.setItem('qc-fixcam','1');}catch(e){}
  let on=FIXCAM_LIVE;try{on=on||localStorage.getItem('qc-fixcam')==='1';}catch(e){}if(!on)return;
  const STEP=Math.PI/4,LIM=STEP+1e-3,FC={on:true,STEP};window.__FIXCAM=FC;
  const free=()=>{try{if(window.__HERO&&window.__HERO.act)return true;if(window.__RAIDCAM&&window.__RAIDCAM.act)return true;}catch(e){}/* hero view Look Lab turns freely */try{if(typeof isGM==='function'&&isGM())return true;}catch(e){}try{if(zoneOf(player.x)==='qshed')return true;}catch(e){}return false;};
  const clamp=v=>Math.max(-LIM,Math.min(LIM,v));
  FC.free=free;
  const _rc=rotateCam;rotateCam=function(d){if(free())return _rc.apply(this,arguments);const n=Math.round(yawT/STEP)+((typeof MIR!=='undefined'&&MIR)?-d:d);yawT=clamp(n*STEP);};
  const _uc=updateCamera;updateCamera=function(dt,snap){try{if(running&&!overlay&&!free()&&Math.abs(yawT)>LIM)yawT=clamp(yawT);}catch(e){}return _uc.apply(this,arguments);};
  /* dim the turn button that has reached its step */
  setInterval(()=>{try{const L=document.getElementById('rotL'),R=document.getElementById('rotR');if(!L||!R)return;const f=free(),s=(typeof MIR!=='undefined'&&MIR)?-1:1,n=Math.round(yawT/STEP)*s;
    L.style.opacity=(!f&&n<=-1)?'.35':'';R.style.opacity=(!f&&n>=1)?'.35':'';}catch(e){}},250);
})();
