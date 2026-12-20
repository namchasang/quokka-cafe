/* Collision for vehicles and big props, plus lighter frames while walking (Paul, 15 Dec 2026: a player said Kip walks through cars and
   buildings and the frame rate drops when walking around). `?nocolp` = no collision additions, `?noshadowt` = shadows every frame.
   Collision: the Island Builder's buildings already block (IslandMap `solidAt`); this adds the moving and parked vehicles of the Rottnest
   map (bus, food truck, trains; boats stay out), the builder's bigger props (bus stops, picnic tables, playground, carts, racks, lamps, bins)
   and the vehicles of every edge map. Kip is never trapped: a step is only refused when it would move INTO a box he is not already in, and
   he slides along it. Vehicles on the island brake for Kip too (Vehicle Engine blockers).
   Frames: the sun's shadow map is redrawn every 2nd frame (every 3rd on Graphics Low) instead of every frame; foliage chunks build one per
   frame instead of four (no hitch when new ground comes into range). */
var COLP_LIVE=!/[?&#]nocolp\b/.test(location.search+location.hash);
window.__COLP={};
(function(){
  const QS=location.search+location.hash;
  /* ---------- frames ---------- */
  if(!/[?&#]noshadowt\b/.test(QS)){
    try{renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}catch(e){}
    let fr=0;const every=()=>{const g=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase();return g.startsWith('l')?4:2;};
    (function tick(){requestAnimationFrame(tick);fr++;if(fr%every()===0){try{renderer.shadowMap.needsUpdate=true;}catch(e){}}})();
    window.__COLP.shadowT=true;
  }
  window.__FOLBUD=1;/* Foliage Engine: chunks built per update (was 4) */
  if(!COLP_LIVE)return;
  /* ---------- collision ---------- */
  const IB=()=>{try{return IBMAP;}catch(e){return null;}};
  const isl=()=>{try{const B=IB();return B&&B.done&&B.I&&B.I.E&&B.I.E.veh&&zoneOf(player.x)==='island'?B:null;}catch(e){return null;}};
  /* a vehicle (or each car of a train) as a box in its own engine's space; (lx,lz) is the point in that space, rad the margin there */
  const boxHit=(V,lx,lz,rad)=>{if(!V||!V.all)return null;
    for(const v of V.all){if(!v||v.cat==='water'||v.cat==='air'||!v.g||!v.g.visible)continue;
      const cars=v.cars||[v.g],hw=(v.W||1.6)/2;
      for(const C of cars){if(C.visible===false)continue;const L=(C.userData&&C.userData.L)||v.L||4,ry=C.rotation.y,dx=lx-C.position.x,dz=lz-C.position.z;
        const a=dx*Math.cos(ry)-dz*Math.sin(ry),b=dx*Math.sin(ry)+dz*Math.cos(ry);if(Math.abs(a)<L/2+rad&&Math.abs(b)<hw+rad)return v;}}
    return null;};
  /* the island's bigger props, once per island build: [gameX, gameZ, radius] */
  const PR={busstop:.75,picnic:.8,playground:1.6,icecart:.85,cafeset:.7,bikerack:.5,surfrack:.6,lamp:.18,bin:.2};
  let propDoc=null,props=[];
  const propList=B=>{if(propDoc!==B.doc){propDoc=B.doc;props=[];try{(B.doc.props||[]).forEach(p=>{const r=PR[p.k];if(!r||p.fixed)return;const g=B.toGame(p.x,p.z);props.push([g[0],g[1],r]);});}catch(e){}}return props;};
  const hitIsland=(B,x,z,rad)=>{const K=B.K,m=B.toMap(x,z);
    if(boxHit(B.I.E.veh,m[0],m[1],rad*K))return true;
    const P=propList(B);for(const p of P){if(Math.abs(x-p[0])<p[2]+.3&&Math.abs(z-p[1])<p[2]+.3&&Math.hypot(x-p[0],z-p[1])<p[2]+Math.min(rad,.25))return true;}
    return false;};
  const hitEdge=(x,z,rad)=>{try{const k=zoneOf(x);if(typeof RT!=='undefined'&&RT.ids&&RT.ids.includes(k))return false;/* the road-trip part has its own */
      const M=EDGES.maps&&EDGES.maps[k];if(!M||!M.V)return false;return !!boxHit(M.V,x-M.CX,z-M.CZ,rad);}catch(e){return false;}};
  const hit=(x,z,rad)=>{const B=isl();if(B)return hitIsland(B,x,z,rad);return hitEdge(x,z,rad);};
  window.__COLP.hit=hit;window.__COLP.props=()=>props;window.__COLP.box=(x,z,rad)=>{const B=isl();return B?boxHit(B.I.E.veh,...B.toMap(x,z),rad*B.K):null;};
  {const _up=updatePlayer;updatePlayer=function(dt){const px=player.x,pz=player.z;const r=_up.apply(this,arguments);
    try{if(player.x!==px||player.z!==pz){const rad=player.bike?.6:.3;
      if(hit(player.x,player.z,rad)&&!hit(px,pz,rad)){/* slide along it, or stop */
        if(!hit(player.x,pz,rad))player.z=pz;else if(!hit(px,player.z,rad))player.x=px;else{player.x=px;player.z=pz;}}}}catch(e){}
    return r;};}
  /* vehicles on the island stop for Kip (the Vehicle Engine reads [[x,z,r],...] in map space); redone after every island rebuild */
  let lastV=null;
  (function bk(){setTimeout(bk,1000);try{const B=IB();const V=B&&B.done&&B.I&&B.I.E&&B.I.E.veh;if(V&&V!==lastV&&V.setBlockers){lastV=V;
    V.setBlockers(()=>{const m=B.toMap(player.x,player.z);return [[m[0],m[1],(player.bike?.6:.4)*B.K]];});}}catch(e){}})();
  console.log('COLP on');
})();
