/* Wharf Engine lab: the shared island test coast, the Water Sea Engine round the piles, and the wharf running out to sea.
   Kip walks it for real: W A S D / arrows (or drag the stick), he stands on the deck, the ramp, the gangway and the pontoon,
   and stops at the rails and the water's edge. Night, wind and tide sliders; 'Follow Kip' camera. */
const T=TerrainEngine.create({size:[150,90],center:[-20,0],res:.4,heightAt:H,seaLevel:0,paths:PATHS});scene.add(T.mesh);
const sea=WaterSea.create({renderer:R,scene,camera:cam,heightAt:H,size:200,ground:null,level:0});sea.setSun(sun.position.clone(),sun.color.clone(),new THREE.Color(0x9fd3ea));
const sx=-10.5,sz=4;const W=WHARF_ENGINE.create({heightAt:H,seaLevel:0});W.build({x:sx,z:sz,ang:Math.PI,len:26,width:3,deck:1.3,head:{len:9,width:14},pontoon:true,boats:2,gulls:6});scene.add(W.root);
/* Kip at game height (2.3) */
let kip=null;try{kip=ANIME_CHARS.create(ANIME_CHARS.CAST.kip,{});kip.root.scale.setScalar(2.3/1.55);kip.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(kip.root);}catch(e){console.warn(e);}
const P={x:sx+3,z:sz,a:Math.PI/2,spd:0};const key={};addEventListener('keydown',e=>{key[e.key.toLowerCase()]=1;});addEventListener('keyup',e=>{key[e.key.toLowerCase()]=0;});
const yAt=(x,z)=>{const w=W.h(x,z);if(w!=null)return w;const g=H(x,z);return g>-.05?g:null;/* water: not walkable */};
const blockedAt=(x,z)=>{if(yAt(x,z)==null)return true;for(const s of W.solids)if(Math.hypot(x-s[0],z-s[1])<s[2]+.25)return true;return false;};
let night=0,wind=.5,follow=true;
ui('<div style="margin-top:6px">Kip: <b>W A S D</b> or arrows</div><label>🌙 Night <input type="range" id="wN" min="0" max="1" step=".05" value="0"></label><label>💨 Wind <input type="range" id="wW" min="0" max="1" step=".05" value=".5"></label><label><input type="checkbox" id="wF" checked> Follow Kip</label><div id="wInfo" style="opacity:.8"></div>');
document.getElementById('wN').oninput=e=>{night=+e.target.value;hemi.intensity=.5-.38*night;sun.intensity=1.05-.9*night;scene.background.setRGB(.62-.5*night,.83-.66*night,.92-.62*night);};
document.getElementById('wW').oninput=e=>{wind=+e.target.value;};document.getElementById('wF').onchange=e=>{follow=e.target.checked;};
cam.position.set(sx-20,14,sz+20);ctl.target.set(sx-16,1,sz);
onFrame((t,dt)=>{W.tick(dt,{dark:night,wind});
  const f=(key.w||key.arrowup?1:0)-(key.s||key.arrowdown?1:0),r=(key.d||key.arrowright?1:0)-(key.a||key.arrowleft?1:0);
  /* camera-relative movement */const cf=new THREE.Vector3();cam.getWorldDirection(cf);cf.y=0;cf.normalize();const cr=new THREE.Vector3(-cf.z,0,cf.x);
  const mv=cf.multiplyScalar(f).add(cr.multiplyScalar(r));const m=mv.length();let moving=0;
  if(m>.01){mv.normalize();const st=dt*3.2,nx=P.x+mv.x*st,nz=P.z+mv.z*st;P.a=Math.atan2(mv.x,mv.z);
    if(!blockedAt(nx,nz)){P.x=nx;P.z=nz;moving=1;}else if(!blockedAt(nx,P.z)){P.x=nx;moving=1;}else if(!blockedAt(P.x,nz)){P.z=nz;moving=1;}}
  const y=yAt(P.x,P.z);if(kip){kip.root.position.set(P.x,y==null?0:y,P.z);kip.root.rotation.y=P.a;kip.update(dt,moving);}
  if(follow){const tx=P.x,tz=P.z,ty=(y||0)+1;ctl.target.lerp(new THREE.Vector3(tx,ty,tz),Math.min(1,dt*4));const off=new THREE.Vector3(0,9,12);cam.position.lerp(new THREE.Vector3(tx+off.x,ty+off.y,tz+off.z),Math.min(1,dt*3));}
  const on=W.h(P.x,P.z);document.getElementById('wInfo').textContent=on!=null?'On the wharf · deck height '+on.toFixed(2):'On land';});
setRender(t=>sea.render(t));window.__W=W;window.__P=P;
