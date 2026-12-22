/* ===== Raid camera + arena-wide boss skills (Paul, 22 Dec 2026: 'ผมชอบมุมมองกล้องของ raid boss แบบภาพ 4' + 'Raid boss มีสกิลที่เป็น aoe ทั้ง map ไม๊' -> 'ทำเลย') =====
   Look Lab ?raidwide (remembered qc-raidwide, ?noraidwide clears). LIVE since 23 Dec 2026 for every raid; ?noraidwide = the old camera and attacks for the visit.
   The skills are game-src/brewmaster/raid-wide.js (raid.js reads window.__RAIDCAM.on). This part is the camera, only in zone 'silkarena' while a raid
   is set up: far behind Kip, 33 degrees down, wide lens, Sylvara kept near the middle of the picture so nearly the whole floor shows. It turns by
   itself only when she is off the middle, slowly while an arena-wide mark is out; a drag or the turn buttons win for 3 s. Zoom works as usual.
   With ?raidwide in the address the game goes straight to the arena with Mudge and Coral (same entry checks as the pub board). */
var RAIDWIDE_LIVE=true;/* Paul, 23 Dec 2026: 'ขึ้นเกมได้: raidwide' */
const RAIDCAM=(()=>{const q=location.search+location.hash,inUrl=/[?&#]raidwide\b/.test(q);let lab=false;
  try{if(/[?&#]noraidwide\b/.test(q))localStorage.removeItem('qc-raidwide');else if(inUrl)localStorage.setItem('qc-raidwide','1');lab=localStorage.getItem('qc-raidwide')==='1';}catch(e){}
  const R={on:(RAIDWIDE_LIVE&&!/[?&#]noraidwide\b/.test(q))||lab,act:false,tilt:33,dist:19.5,fov:40,shake:0,cutD:{value:new THREE.Vector3(0,1,7540)}};window.__RAIDCAM=R;if(!R.on)return R;
  /* short screens: a slim boss bar, smaller banner and toast, so Sylvara is not hidden behind them */
  {const st=document.createElement('style');st.textContent='body.raidOn #toast{max-width:46vw!important;font-size:12px!important;padding:5px 10px!important}@media(max-height:520px){#raidHud .rb{width:min(330px,40vw)!important;padding:2px 9px 4px!important;top:4px!important}#raidHud .rb b{font-size:12px!important}#raidHud .rb span{font-size:10px!important}#raidHud .rb .bar{height:7px!important;margin-top:1px!important}#raidHud .silkCast{font-size:11px!important;line-height:1.1}#raidHud .bn{font-size:20px!important;top:44%!important}#raidHud .bn small{font-size:12px!important}#raidHud .pf{width:118px!important;gap:3px!important}#raidHud .pm{padding:1px 6px 3px!important}#raidHud .pm b{font-size:11px!important}#raidHud .pm small{font-size:10px!important}#raidHud .pm .bar{height:5px!important}}';document.head.appendChild(st);}
  const CX=7540,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),T=new THREE.Vector3();let y=0,off=0,hold=0,last=0,keep=null,sd=0;
  const u0=updateCamera;
  updateCamera=function(dt,snap){let run=null;try{run=running&&!transit&&zoneOf(player.x)==='silkarena'&&window.__RAIDRUN;}catch(e){}
    const core=run&&run.core;
    if(!core){if(R.act){R.act=false;yaw=yawT=0;camera.fov=keep.fov;camera.updateProjectionMatrix();}return u0.apply(this,arguments);}
    const first=!R.act;if(first){R.act=true;keep={fov:camera.fov};y=0;off=0;hold=0;yaw=yawT=last=0;}
    /* what the player turned since the last frame (drag, buttons, keys) */
    const d=yawT-last;if(Math.abs(d)>1e-4){off=wrap(off+d);hold=3;}
    u0.apply(this,arguments);dt=Math.min(.1,dt||0);
    const k={x:player.x-CX,z:player.z},b=core.boss,bx=k.x-b.x,bz=k.z-b.z,bd=Math.hypot(bx,bz);
    const wide=core.st.markers.some(m=>m.wide);
    if(hold>0)hold-=dt;else off*=Math.exp(-dt*1.6);
    if(bd>1.2&&!core.result){const e=wrap(Math.atan2(bx,bz)-y),a=Math.abs(e),dead=wide?.5:.16;
      if(a>dead)y+=Math.sign(e)*Math.min(a-dead,Math.min(2.4,(a-dead)*2.6)*clamp((bd-1.2)/3.5,0,1)*(wide?.45:1)*dt);}
    y=wrap(y);const Y=y+off;yaw=yawT=last=Y;
    const f=bd>.01?Math.min(.4,5.8/bd):0,tx=player.x-bx*f,tz=player.z-bz*f,ty=.9+groundY(player.x,player.z);
    const e2=first||snap?1:1-Math.exp(-dt*5);if(first||snap)T.set(tx,ty,tz);else{T.x+=(tx-T.x)*e2;T.y+=(ty-T.y)*e2;T.z+=(tz-T.z)*e2;}
    const D=(R.dist+clamp(bd-8,0,14)*.55)*Math.max(.55,Math.min(1.5,zm));sd=first?D:sd+(D-sd)*Math.min(1,dt*6);const t=R.tilt*Math.PI/180,h=Math.cos(t)*sd;
    camera.position.set(T.x+Math.sin(Y)*h,T.y+Math.sin(t)*sd,T.z+Math.cos(Y)*h);
    if(R.shake>0){R.shake=Math.max(0,R.shake-dt);const s=R.shake*.5,n=performance.now();camera.position.x+=Math.sin(n*.09)*s;camera.position.y+=Math.sin(n*.123)*s;}
    camera.lookAt(T);const fv=camera.aspect<1?52:R.fov;if(camera.fov!==fv){camera.fov=fv;camera.updateProjectionMatrix();}
    for(let i=0;i<BB.length;i++)BB[i].rotation.y=Y;
    if(scene.fog){scene.fog.near=42;scene.fog.far=88;}
    R.cutD.value.set(Math.sin(Y),Math.cos(Y),CX);
  };
  /* the lab link drops Kip straight into the arena, once */
  if(inUrl){let n=0;const iv=setInterval(()=>{try{if(++n>400||window.__RAIDCFG)return clearInterval(iv);
      if(!running||transit||overlay||(ui.dlg&&!ui.dlg.hidden)||!brewAllowed()||!window.__RAID||!window.__RAID.enter)return;
      clearInterval(iv);const g=window.__RAID.canEnter('silkarena');if(!g.ok)return toast(g.why,4);
      window.__RAID.enter('silkarena',{allies:['mudge','coral'],mode:'Normal'});}catch(e){}},1500);}
  return R;})();
