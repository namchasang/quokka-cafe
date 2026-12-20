/* WO-8 steps 2 and 3 (Paul, 20 Dec 2026, claude/quokka-cafe-performance-plan.md). Both OFF unless the address has the switch;
   nothing here is live until Paul says so. window.__PERF2.
   ?perf2  Only this map stays in the scene: a top-level group of 40+ objects that lies far from Kip (the island while he is in a
           forest map, a trip map while he is on the island...) is hidden, so part 188-speed parks it (no matrix updates, no traversal
           per frame). When Kip comes back to it, it is shown again. ?noperf2 clears the remembered switch.
   ?perf3  A fixed light budget: only the nearest PERF2.LB point lights within PERF2.LR units of Kip stay on, the rest are hidden, and
           zero-strength lights top the count up to LB, so every map draws with the same number of lights (r128 builds a new
           shader per light count; the count differed per map, 15-29, so programs piled up). This can change how a lamp-heavy
           place looks (more than LB lamps near Kip), so it is a Look Lab switch: compare screenshots before it goes live. */
const PERF2={p2:false,p3:false,p4:false,SR:.6,off4:new Set(),hid:new Set(),hidL:new Set(),hidAt:new WeakMap(),p5:false,FREE_MS:45000,freed:0,LB:8,LR:160,R:150,n:0,t4:0,pad:[],last:'',seen:new WeakMap()};window.__PERF2=PERF2;
/* live 20 Dec 2026 (Paul: 'เปิดทั้งหมด'): perf2, perf3 and perf4 are ON for everyone. ?noperf2 turns all three off for the visit (also ?noperf3 / ?noperf4 one by one). */
(function(){let q=location.search+location.hash;const no=n=>new RegExp('[?&#]no'+n+'\\b').test(q);
 PERF2.p2=!(no('perf2'));PERF2.p3=!(no('perf2')||no('perf3'));PERF2.p4=!(no('perf2')||no('perf4'));PERF2.p5=PERF2.p2&&!no('freegpu');
})();
if(PERF2.p2||PERF2.p3||PERF2.p4)(()=>{
 const B=new THREE.Box3(),V3=new THREE.Vector3();
 function kip(){V3.set(player.x,0,player.z);try{scene.updateMatrixWorld();scene.localToWorld(V3);}catch(e){}return V3;}  /* Kip in world space: on Rottnest the scene is mirrored (scale.x -1), so player.x is not world x (Paul, 20 Dec 2026: 'สะพานกระพริบอยู่ตลอด': the wharf was 'far' and hidden every frame) */  /* world x = player.x (checked against the group boxes in QA); the mesh can lag a frame or two behind a map change */
 function count(o){let n=0;o.traverse(()=>{n++});return n}
 /* world-space box of a top-level group, cached while its child count does not change */
 /* (Paul, 20 Dec 2026: 'ตัว kip มันกระพริบ'): a group that moves (characters, vehicles) is measured again, not taken from the cache */
 function box(o){let c=PERF2.seen.get(o);const px=o.position.x,pz=o.position.z;
  /* a group parked out of the scene (part 188-speed) has no mirrored parent: its box would be wrong, keep the one measured in the scene */
  if(c&&o.parent!==scene)return c;
  if(c&&c.k===o.children.length&&Math.abs(c.px-px)<.5&&Math.abs(c.pz-pz)<.5)return c;
  o.updateWorldMatrix(true,true);B.setFromObject(o);c={k:o.children.length,b:B.clone(),n:c&&c.k===o.children.length?c.n:count(o),px,pz};PERF2.seen.set(o,c);return c;}
 /* a group that holds Kip (his anime model, his bike or car) is never hidden */
 function hasKip(o){if(o.__perf2Kip!==undefined&&o.__perf2KipT>performance.now()-3000)return o.__perf2Kip;let k=false;
  try{const pm=player.mesh;o.traverse(x=>{if(k)return;if(x===pm||(x.userData&&(x.userData.kip||x.userData.isKip)))k=true;});}catch(e){}
  if(!k){try{const W=new THREE.Vector3();if(player.mesh){player.mesh.getWorldPosition(W);}const c=PERF2.seen.get(o);if(c&&c.b.distanceToPoint(W)<6&&c.n<400)k=true;}catch(e){}}
  o.__perf2Kip=k;o.__perf2KipT=performance.now();return k;}
 const GU=new Set();
 function freeGpu(root){let n=0;GU.clear();
  root.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine)return;const g=o.geometry;if(g&&!GU.has(g)){GU.add(g);g.dispose();n++;}
   const ms=Array.isArray(o.material)?o.material:[o.material];
   ms.forEach(m=>{if(!m||GU.has(m))return;GU.add(m);if(m.isShaderMaterial)return;
    ['map','emissiveMap','alphaMap','normalMap','roughnessMap','aoMap','bumpMap'].forEach(k=>{const t=m[k];
     /* textures stay on the card (Paul, 20 Dec 2026: Brick Town ground turned white): engines redraw shared canvases for the next map, so a re-upload read another map's picture */void t;});});});
  return n;}
 PERF2.freeGpu=freeGpu;
 function step(){
  if(typeof running!=='undefined'&&!running)return;if(typeof overlay!=='undefined'&&overlay==='sty')return;
  const p=kip();
  if(PERF2.p2){
   const keep=new Set();
   /* (Paul, 20 Dec 2026: 'สะพานกระพริบอยู่ตลอด') groups I hid may be parked out of the scene by part 188-speed: check them too, or they never come back */
   const L=scene.children.slice();PERF2.hid.forEach(o=>{if(o.parent!==scene)L.push(o)});
   L.forEach(o=>{
    if(o.isLight||o.isCamera||o===player.mesh||!o.children.length||o.__perf2Skip)return;
    if(!o.visible&&!PERF2.hid.has(o))return;               /* hidden by somebody else: not mine */
    const c=box(o);if(c.n<40||c.b.isEmpty())return;
    const far=c.b.distanceToPoint(p)>PERF2.R&&!hasKip(o);
    if(far&&o.visible){o.visible=false;PERF2.hid.add(o);PERF2.hidAt.set(o,performance.now());PERF2.n++;}
    else if(!far&&PERF2.hid.has(o)){o.visible=true;PERF2.hid.delete(o);PERF2.hidAt.delete(o);o.__gpuFree=0;}   /* the accessor of part 188-speed puts a parked group back */
   });
   /* a group I hid that somebody else showed again stays theirs */
   PERF2.hid.forEach(o=>{if(o.visible){o.__perf2Skip=1;PERF2.hid.delete(o);PERF2.hidAt.delete(o);o.__gpuFree=0;}});
   /* WO-8 item 1 (Paul, 20 Dec 2026 'ทำ 1'): a map hidden for FREEGPU_MS gives its graphics-card memory back (geometry buffers and picture
      textures; the data stays in the page and goes up again by itself the next time the map is drawn). The page's own memory is not freed. */
   if(PERF2.p5){const nw=performance.now();let one=false;
    PERF2.hid.forEach(o=>{if(one||o.__gpuFree||nw-(PERF2.hidAt.get(o)||nw)<PERF2.FREE_MS)return;one=true;o.__gpuFree=1;PERF2.freed+=freeGpu(o);});}
  }
  if(PERF2.p3){
   const pts=[];
   scene.traverse(o=>{if(o.isPointLight&&!o.__pad)pts.push(o)});
   const W=new THREE.Vector3();pts.forEach(l=>{l.getWorldPosition(W);l.__d=W.distanceTo(p)});
   pts.sort((a,b)=>a.__d-b.__d);
   let on=0;
   pts.forEach(l=>{const want=l.__d<=PERF2.LR&&on<PERF2.LB;
    if(want){on++;if(PERF2.hidL.has(l)){l.visible=true;PERF2.hidL.delete(l);}}
    else if(l.visible&&!l.__perf2Skip){l.visible=false;PERF2.hidL.add(l);}});
   /* top up to the budget with zero-strength lights so the shader program is the same on every map */
   while(PERF2.pad.length<PERF2.LB){const l=new THREE.PointLight(0xffffff,0,1);l.__pad=1;l.position.set(0,-9999,0);scene.add(l);PERF2.pad.push(l);}
   const need=Math.max(0,PERF2.LB-on);PERF2.pad.forEach((l,i)=>{l.visible=i<need});
  }
  if(PERF2.p4&&(++PERF2.t4%3===0)){
   /* WO-8 step 4: small pieces (radius under PERF2.SR units: litter, flowers, tufts, small props) stop casting shadows; the sun shadow
      map keeps trees, buildings, vehicles, people. Instanced and skinned meshes are left alone. */
   const Bs=new THREE.Sphere(),Sv=new THREE.Vector3();
   scene.traverseVisible(o=>{if(!o.isMesh||!o.castShadow||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry)return;
    const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;
    o.getWorldScale(Sv);const r=g.boundingSphere.radius*Math.max(Math.abs(Sv.x),Math.abs(Sv.y),Math.abs(Sv.z));
    if(r<PERF2.SR){o.castShadow=false;PERF2.off4.add(o);}});
  }
  PERF2.last=Object.keys({a:1}).length?'hidden groups '+PERF2.hid.size+' / lights hidden '+PERF2.hidL.size:'';
 }
 /* an own light group keeps its place: lights I hid come back when Kip is near again; nobody else sets visible on them */
 (function loop(){try{step()}catch(e){console.warn('perf2',e)}setTimeout(loop,600);})();
 PERF2.step=step;PERF2.off=function(){PERF2.p4=false;PERF2.off4.forEach(o=>{o.castShadow=true});PERF2.off4.clear();PERF2.p2=PERF2.p3=false;PERF2.hid.forEach(o=>{o.visible=true});PERF2.hid.clear();PERF2.hidL.forEach(l=>{l.visible=true});PERF2.hidL.clear();PERF2.pad.forEach(l=>{l.visible=false});};
})();
/* WO-8 step 4b (Paul, 20 Dec 2026 'ทำเลย', Look Lab, OFF): ?treelod = far trees draw fewer leaf cards (and cast a thinner shadow); ?notreelod clears. Tree Engine card LOD, see lib/engines/trees/trees.js. window.__TREELOD */
const TREELOD_LIVE=true; /* live 20 Dec 2026 (Paul: 'ขึ้นเกมได้'); ?notreelod = off for the visit */
(function(){let q=location.search+location.hash,on=false;try{on=TREELOD_LIVE&&!/[?&#]notreelod\b/.test(q);}catch(e){on=TREELOD_LIVE;}
 window.__TREELOD={on,set(v,a){this.on=!!v;if(window.TreeEngine&&TreeEngine.setLod)TreeEngine.setLod(!!v,a);}};
 /* distances follow the camera: the zoomed-out game camera stands 35-60 units from Kip, so trees within ~22 units of Kip keep every card */
 window.__TREELOD.tick=function(){if(!this.on)return;try{const pp=new THREE.Vector3(player.x,0,player.z),cw=new THREE.Vector3();try{scene.localToWorld(pp);}catch(e){}camera.getWorldPosition(cw);const d=cw.distanceTo(pp);const gl=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase(),f=gl.startsWith('l')?.55:gl.startsWith('m')?.8:1;
 /* WO-8 item 4 (Paul, 20 Dec 2026): Low / Medium thin the crowns and the tree shadows sooner and harder (High as before) */
 this.set(true,{cam:cw,s0:d+22*f,s1:d+75*f,h0:d+16*f,h1:d+55*f,share:f<1?(f<.6?.72:.64):undefined,hshare:f<1?(f<.6?.85:.78):undefined});}catch(e){}};
 (function lp(){try{window.__TREELOD.tick()}catch(e){}setTimeout(lp,500)})();
 if(on)window.__TREELOD.set(true);})();
