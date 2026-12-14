// ---------- Watering action (Paul, 14 Dec 2026: 'เพิ่ม action ตอนรดน้ำต้นไม้') ----------
// When Kip waters a bed (waterPlot), he turns to the bed, a Garden Engine watering can appears in front of him, tips over the bed
// and pours a stream of drops onto the soil (about 1.4 s), then goes away. Works on the farm and the old island beds.
// Look Lab: WATERCAN_LIVE=false, ?watercan = on, ?nowatercan = off. window.__WCAN.play(i) for QA.
var WATERCAN_LIVE=false;
(()=>{const Q=location.search+location.hash;if(/[?&#]nowatercan\b/.test(Q))return;if(!(WATERCAN_LIVE||/[?&#]watercan\b/.test(Q)))return;
  let E=null,can=null,drops=null,busy=0;const N=36;
  function eng(){if(E)return E;try{E=(typeof FARM!=='undefined'&&FARM.E)||GARDEN_ENGINE.create({gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding,quality:1});}catch(e){E=null;}return E;}
  function make(){if(can)return can;const e=eng();can=new THREE.Group();can.name='kip-watercan';
    try{const g=e.prop('can',{});g.scale.setScalar(1.05);can.add(g);can.userData.g=g;}catch(err){const m=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.3,12),new THREE.MeshLambertMaterial({color:0x5f9c8a}));m.position.y=.15;can.add(m);}
    can.visible=false;scene.add(can);
    const pos=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    drops=new THREE.Points(geo,new THREE.PointsMaterial({color:0x9fdcff,size:.13,transparent:true,opacity:.95,depthWrite:false}));drops.visible=false;drops.frustumCulled=false;scene.add(drops);
    drops.userData.v=Array.from({length:N},()=>({t:-1,x:0,y:0,z:0,vx:0,vy:0,vz:0}));return can;}
  function kipEntry(){try{return player.mesh.__toon||null;}catch(e){return null;}}
  function play(i){const P=PLOTS[i];if(!P||busy)return;make();const tx=P.x,tz=P.z;
    const yaw=Math.atan2(tx-player.x,tz-player.z),e=kipEntry();
    const dist=.42;/* held in his right paw, out to the side so the camera sees it past his body */
    const t0=performance.now();busy=1;can.visible=true;drops.visible=true;
    const D=drops.userData.v;D.forEach(d=>d.t=-1);let emitAcc=0,last=t0;
    let t=0;function step(now){const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;t+=dt;/* time steps capped so a slow frame never skips the pour */
      if(e){e.yaw=e.yawT=yaw;}player.moving=false;
      const fx=Math.sin(yaw),fz=Math.cos(yaw);let gy=0;try{gy=groundY(player.x,player.z)||0;}catch(err){}
      const rx=fz,rz=-fx,side=(window.__WCAN&&__WCAN.side!=null)?__WCAN.side:.38;const x=player.x+fx*dist+rx*side,z=player.z+fz*dist+rz*side;
      /* tip: 0 -> .9 rad in .3 s, hold, back in .3 s */
      const tip=t<.3?t/.3:t<1.15?1:Math.max(0,1-(t-1.15)/.3);
      can.position.set(x,gy+.55+.1*Math.sin(t*9)*(tip>.9?.15:0),z);can.rotation.set(0,yaw-Math.PI/2,0);can.rotateZ(-tip*.85);
      /* spout ~ .3 in front of the can, a little down when tipped */
      const sx=x+fx*.3,sz=z+fz*.3,sy=gy+.55+.12-tip*.18;
      if(tip>.75&&t<1.15){emitAcc+=dt*80;while(emitAcc>=1){emitAcc--;const d=D.find(q=>q.t<0);if(!d)break;
        d.t=0;d.x=sx;d.y=sy;d.z=sz;d.vx=fx*.9+(Math.random()-.5)*.25;d.vz=fz*.9+(Math.random()-.5)*.25;d.vy=-.2-Math.random()*.3;}}
      const A=drops.geometry.attributes.position;
      D.forEach((d,k)=>{if(d.t>=0){d.t+=dt;d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<gy+.05||d.t>1)d.t=-1;}
        A.array[k*3]=d.t<0?0:d.x;A.array[k*3+1]=d.t<0?-99:d.y;A.array[k*3+2]=d.t<0?0:d.z;});A.needsUpdate=true;
      if(t<1.5)requestAnimationFrame(step);else{can.visible=false;drops.visible=false;busy=0;}}
    requestAnimationFrame(step);}
  const _w=waterPlot;waterPlot=function(i){const r=_w.apply(this,arguments);try{play(i);}catch(e){console.warn('watercan',e);busy=0;}return r;};
  window.__WCAN={side:null,play,get busy(){return busy;}};
})();
