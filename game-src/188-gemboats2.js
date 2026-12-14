// ---------- Garage boats you can really take out (Paul, 14 Dec 2026: 'ทำระบบเรือที่ซื้อแล้วใช้ได้จริงบน Rottnest') ----------
// The Garage's Blender boats (row boat, two-seat kayak, glass-bottom boat; lib/models/shop/<id>.glb) join the gem boats of part
// 188-gemlook: bought with gems in the Garage (server price boat_<id>, ownership only from qc_me), then listed in 'Your boats' at the
// Main Jetty (talk to Gus) and driven round Rottnest like any boat. The model is the Garage GLB, laid along +x (bow), scaled to its length
// and floated (BOATS.mk[k] returns a group at once and fills it when the file has loaded). ?nogemboats2 = off.
(()=>{if(/[?&#]nogemboats2\b/.test(location.search+location.hash))return;if(typeof BOATS==='undefined')return;
  const DEF={row:{name:'Timber row boat',gem:300,deck:.32,vmax:4.2,turn:2.8,L:3.2,flip:false,rot:0,note:'Oars, rope and a life jacket. Slow and steady.'},
    kayak:{name:'Two-seat kayak',gem:450,deck:.22,vmax:4.8,turn:3.4,L:3.4,flip:false,note:'Light and quick to turn.'},
    glass:{name:'Glass-bottom boat',gem:700,deck:.5,vmax:6,turn:2.2,L:5.2,flip:false,rare:true,note:'See the fish under the boat. Rare fish bite anywhere at sea.'}};
  Object.keys(DEF).forEach(k=>{const d=DEF[k];BOATS.gem[k]={deck:d.deck,name:d.name,gem:d.gem,vmax:d.vmax,turn:d.turn,note:d.note,glb:1,rare:!!d.rare};});
  BOATS.mk=BOATS.mk||{};
  Object.keys(DEF).forEach(k=>{BOATS.mk[k]=skin=>{const g=new THREE.Group();g.__islKeep=1;g.userData.gem=true;
    try{const G=window.__GARAGE;const p=G&&G.inst&&G.inst(k,skin||null);Promise.resolve(p).then(m=>{if(!m)return;m=m.clone?m:m;
      m.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(m);const sz=b.getSize(new THREE.Vector3());
      if(DEF[k].rot!=null)m.rotation.y=DEF[k].rot;else if(sz.z>sz.x)m.rotation.y=Math.PI/2;if(DEF[k].flip)m.rotation.y+=Math.PI;m.updateMatrixWorld(true);
      b=new THREE.Box3().setFromObject(m);const L=Math.max(b.max.x-b.min.x,.01),s=DEF[k].L/L;m.scale.multiplyScalar(s);m.updateMatrixWorld(true);
      b=new THREE.Box3().setFromObject(m);const c=b.getCenter(new THREE.Vector3());m.position.x-=c.x;m.position.z-=c.z;m.position.y-=b.min.y+.28;
      m.traverse(o=>{o.__pxSkip=1;if(o.isMesh)o.castShadow=true;});g.add(m);}).catch(e=>console.warn('gemboats2',k,e));}catch(e){console.warn('gemboats2',e);}
    return g;};});
  window.__GEMBOATS2={DEF};
})();
