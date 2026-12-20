// ---------- Station people for the Adventurer quest (Paul, 17 Dec 2026: 'ปุ่มขึ้นคำว่านายสถานี แต่ไม่มีตัว NPC'; `?nostationmaster` = off) ----------
// BW01 (part 039) sends Kip to the Fremantle stationmaster and to Ned at Brick Town Station; rail2 (part 188-rail2, line ~213) already has the tap
// points 'BW01 · นายสถานี Fremantle' (station-local 2, 4.2) and 'BW01 · Ned' (2, -1.5) but nobody stood there. This part puts an Anime NPC beside each:
// Stationmaster Fenn at Fremantle Station and Ned at Brick Town Station (navy cap, hi-vis).
const STMASTER_LIVE=!/[?&#]nostationmaster\b/.test(location.search+location.hash);
if(STMASTER_LIVE)(()=>{
  const DEF={r2fre:{st:'fre',pos:[2.9,4.1],cast:'bob'}};/* Ned at Brick Town Station is gone (Paul, 19 Dec 2026: only Stationmaster Ted, who stands in the town, part 188-brickquests) */
  const G={},M={};
  function build(z){const d=DEF[z];let S;try{S=RAIL2.STATIONS[d.st];}catch(e){}if(!S||typeof ANIME_CHARS==='undefined')return;const g=new THREE.Group();g.__islKeep=1;g.position.set(S.x,0,0);G[z]=g;
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[d.cast]));sp.hat={k:'captain',c:'#24406a',b:'#f2c230'};sp.name='Stationmaster Fenn';/* name tag (was the cast's 'Bob') */sp.prop=null;sp.acc=Object.assign({},sp.acc,{hivis:true});
      const m=ANIME_CHARS.create(sp,{gammaOut:true});m.root.traverse(o=>{o.__pxSkip=1;if(o.isMesh)o.castShadow=true;});
      m.root.scale.setScalar(1.45*.95/(sp.h||1.6));m.root.position.set(d.pos[0],0,d.pos[1]);g.add(m.root);M[z]=m;}catch(e){console.warn('station person',e);}
    scene.add(g);}
  let last=performance.now();(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,((now||last)-last)/1000);last=now||last;
    try{const z=zoneOf(player.x);for(const k in DEF){const on=z===k;if(on&&!G[k])build(k);if(G[k])G[k].visible=on;
      if(on&&M[k]){const dx=player.x-(G[k].position.x+DEF[k].pos[0]),dz=player.z-DEF[k].pos[1];M[k].root.rotation.y=Math.hypot(dx,dz)<7?Math.atan2(dx,dz):0;M[k].update(dt,0);}}}catch(e){}})();
  window.__STMASTER={G,M};
})();
