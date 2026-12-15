/* See-through trees (Paul, 15 Dec 2026: 'ถ้าต้นไม้บัง kip ให้ปรับเป็นโปร่งแสงทั้งต้น'): the Tree Engine draws any whole tree whose crown stands between Kip and the camera
   as a dither of holes (crown, trunk and boughs together, shadow kept). Works on every map that uses Tree Engine trees. `?noseetree` = off, `window.__SEETREE`. */
(function(){
  const SEETREE=window.__SEETREE={on:!/[?&#]noseetree\b/.test(location.search+location.hash),min:.2};
  const a=new THREE.Vector3(),b=new THREE.Vector3();
  (function loop(){requestAnimationFrame(loop);
    try{if(!window.TreeEngine||!window.TreeEngine.setSee||typeof player==='undefined'||!player)return;
      if(!SEETREE.on){window.TreeEngine.setSee(a,b,false);return;}
      a.set(player.x,groundY(player.x,player.z)+.9,player.z);scene.updateMatrixWorld();scene.localToWorld(a);camera.getWorldPosition(b);
      window.TreeEngine.setSee(a,b,true,SEETREE.min);}catch(e){}
  })();
})();
