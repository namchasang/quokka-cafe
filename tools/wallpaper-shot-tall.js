// Tall (phone) start-screen wallpaper, the island on the diagonal: VW=1080 VH=1920 SHOT=out.png node tools/qa-probe.mjs "?pnew=6#groves" tools/wallpaper-shot-tall.js 70
// Start-screen wallpaper: a high view of the whole island rendered by the game (28 Nov 2026). Run inside __t.html:
//   python3 tools/qa-hooks.py && VW=1920 VH=1080 SHOT=out.png node tools/qa-probe.mjs "?pnew=6" tools/wallpaper-shot.js 65
// (the snippet keeps every tree chunk, deepens the open sea for the shot only, hides clouds)
/* waits for the builder island (IBMAP.done) first, up to 4 min */
(()=>new Promise(res=>{const t0=Date.now(),go=(()=>{document.body.classList.add('studio');try{dlgQ=[];dlgDone=null;ui.dlg.hidden=true;overlay=null;}catch(e){}S.time=600+Math.round(Math.random()*0);
/* narrow so the map box edges stay out of the frame (6 Dec 2026) */const P=Object.assign({fov:19,y:420,ox:-190,oz:230,lz:16},window.__WP||{});const P_={k:.55};const cx=-38,cz=-.5;
const fol=IBMAP.grp&&IBMAP.grp.getObjectByName('im_fol');if(fol){fol.remove=function(){return this;};}
const I=IBMAP.I;for(let x=-130;x<=130;x+=14)for(let z=-130;z<=130;z+=14){try{I.E.fol.update(1,x,z,{});}catch(e){}}
/* wallpaper only: the open sea drops away from the island so it turns deep blue like the real photo */
scene.updateMatrixWorld(true);['sea4bed','sea4bed2'].forEach(n=>{const o=scene.getObjectByName(n);if(!o)return;const P=o.geometry.attributes.position,v=new THREE.Vector3(),M=o.matrix,Mi=new THREE.Matrix4().copy(M).invert();
  for(let i=0;i<P.count;i++){v.set(P.getX(i),P.getY(i),P.getZ(i)).applyMatrix4(M);let d=0;try{d=IBMAP.landD(v.x,v.z);}catch(e){}const rr=Math.hypot((v.x-cx)/1.7,v.z-cz),e2=Math.max(0,rr-105)*.7;if(d<-6||e2>0){v.y-=Math.min(40,Math.max(d<-6?(-d-6)*(P_.k||.55):0,e2));v.applyMatrix4(Mi);P.setY(i,v.y);}}P.needsUpdate=true;});
/* far shot: shadow map can't cover the island (stripes) */try{renderer.shadowMap.enabled=false;scene.traverse(o=>{if(o.material){[].concat(o.material).forEach(m=>m.needsUpdate=true);}});window.__wpShadow=1;}catch(e){}try{IBMAP.I.E.fol.setQuality(2);['tufts','flowers','wildflowers','reeds','heath','litter','fallingleaves'].forEach(n=>{try{IBMAP.I.E.fol.setLayer(n,false);}catch(e){}});}catch(e){}
/* anything floating high above the island (puffy clouds) is hidden for the shot */setTimeout(()=>{try{const B=new THREE.Box3();let n=0;scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||!o.visible)return;B.setFromObject(o);if(!B.isEmpty()&&B.min.y>18&&B.max.y-B.min.y<60){o.visible=false;n++;}});window.__wpHigh=n;}catch(e){}},3000);
/* sea creatures read as dark blots from this high */try{const wl=IBMAP.grp.getObjectByName('im_wl');if(wl)wl.visible=false;}catch(e){}
try{IBMAP.I.E.terr.setLayer('detail',false);}catch(e){}try{IBMAP.sky.setLayer('cumulus',false);IBMAP.sky.setLayer('birds',false);}catch(e){}
updateCamera=function(){updateMirror();camTarget.x=cx;camTarget.z=cz;try{SEA4.sea.mesh.scale.set(6,1,6);}catch(e){}const s=scene.scale.x,wx=cx*s;camera.fov=P.fov||34;camera.far=3000;camera.near=40;camera.position.set(wx+(P.ox||0),P.y||210,cz+(P.oz||250));camera.lookAt(wx+(P.lx||0),0,cz+(P.lz||-15));camera.updateProjectionMatrix();if(scene.fog){scene.fog.near=600;scene.fog.far=2600;}};
return new Promise(r=>setTimeout(()=>r({fol:!!fol,kids:fol&&fol.children.length}),12000));});const w=()=>{let ok=false;try{ok=IBMAP.done&&IBMAP.grp;}catch(e){}if(ok||Date.now()-t0>240000){window.__wpWait=ok;setTimeout(()=>Promise.resolve(go()).then(res),8000);}else setTimeout(w,1000);};w();}))()
