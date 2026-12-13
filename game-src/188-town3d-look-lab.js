// ---------- South Perth and Perth CBD on a 3D map like Rottnest (Look Lab ?town3d, Paul 12 Dec 2026: "ทำ cbd กับ south perth") ----------
// Paul's plan: keep each town's own buildings, street plan, roads and size exactly as they are; rebuild only what lies under and
// around them with the engines, like Rottnest: the ground (Terrain Engine, grass to the river like Perth's foreshore lawns), the
// river (the Water Sea Engine, the same copy Rottnest uses), the trees (Tree Engine trees standing where the old trees stood, same
// spots and sizes), and birds, dolphins and boats on the river (Life). Old pieces that are replaced (the old river planes, lawns and
// trees) are switched off with layers while this lab is on, never deleted. Each town is built the first time the camera reaches it.
// ?town3d turns it on (or ?sp3d / ?cbd3d for one town); ?town3d=off-style flags are not needed: without them nothing changes.
var TOWN3D_LIVE=false;
(()=>{const Q=location.search+location.hash,ALL=TOWN3D_LIVE||/[?&#]town3d\b/.test(Q);
const ZS=['sp','cbd','freo'].filter(z=>ALL||new RegExp('[?&#]'+z+'3d\\b').test(Q)||z==='freo'&&/[?&#]edges\b/.test(Q));/* Fremantle added 13 Dec 2026 (Paul: 'รีเมค Fremantle'); ?edges also shows it */
if(!ZS.length||typeof IslandMap==='undefined')return;
const TOWN3D={zones:{},on:true};window.__TOWN3D=TOWN3D;
const WL=-.12,LAND=-.03,PAD=4;/* river surface; the new ground sits just under the old pavements and roads (they stay on top) */
const hm=h=>h>.05?LAND:WL+h*.6;
const BX=new THREE.Box3(),SZ=new THREE.Vector3(),COL=new THREE.Color(),HSL={};
const TAVG=new Map(),TC=document.createElement('canvas');TC.width=TC.height=4;const TX=TC.getContext('2d',{willReadFrequently:true});
function avgTex(t){if(!t||!t.image)return null;if(TAVG.has(t))return TAVG.get(t);let c=null;try{const im=t.__src||t.image;if(im.width&&im.height){TX.clearRect(0,0,4,4);TX.drawImage(im,0,0,4,4);const d=TX.getImageData(0,0,4,4).data;let r=0,g=0,b=0,n=0;for(let i=0;i<64;i+=4){if(d[i+3]<40)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++;}if(n)c=new THREE.Color(r/n/255,g/n/255,b/n/255);}}catch(e){}TAVG.set(t,c);return c;}
// old plant billboards (trees, bushes): the sprite tells what it is (plantParse, the same reader the Rottnest 3D trees use)
const PK=new Map();function plantOf(o){if(!o.isMesh||!o.userData||o.userData.frames||BBS&&!BBS.has(o))return null;const t=o.material&&o.material.map;if(!t)return null;if(typeof SIGN_TEX!=='undefined'&&SIGN_TEX.has(t))return null;
  if(PK.has(t))return PK.get(t);const src=t.__src||t.image;let P=null;try{if(src&&src.getContext&&src.width<=96&&src.width*src.height>=100)P=plantParse(src);}catch(e){}PK.set(t,P);return P;}
let BBS=null;
function look(o){/* what an old piece is: 'water', 'lawn', 'tree' or null (keep it) */
  const P=plantOf(o);if(P&&P.kind!=='grass')return 'tree';
  const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||o.isSprite)return null;BX.setFromObject(o);if(BX.isEmpty())return null;BX.getSize(SZ);
  COL.setRGB(1,1,1);if(m.color)COL.copy(m.color);const ta=avgTex(m.map);if(ta)COL.multiply(ta);COL.getHSL(HSL);const area=SZ.x*SZ.z;
  const green=HSL.h>.16&&HSL.h<.45&&HSL.s>.2&&HSL.l>.08&&HSL.l<.8,blue=HSL.h>.45&&HSL.h<.68&&HSL.s>.22;
  if(o===window.water)return 'water';if(o.name&&/water|river/i.test(o.name))return 'water';
  if(SZ.y<.45){if(blue&&area>4)return 'water';if(green&&area>6)return 'lawn';}
  return null;}
const TKIND={jac:'pepper',gum:'gum',pine:'norfolk',palm:'palm',boab:'fig',broad:'pepper',bush:'bush'};
function keepSet(Z){const S=new Set();try{TOON.list.forEach(e=>e.g&&S.add(e.g));}catch(e){}try{S.add(player.g||player.mesh||player.sprite);}catch(e){}if(Z.grp)S.add(Z.grp);if(Z.sea)S.add(Z.sea.mesh);return S;}
function inB(Z,x,z,p){const B=Z.B;p=p||0;return x>B.x1-p&&x<B.x2+p&&z>B.z1-p&&z<B.z2+p;}
// every mesh and sprite of the old town inside the zone, outside our own groups
function pieces(Z){const keep=keepSet(Z),L=[];const sx=scene.scale.x;scene.scale.x=1;scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(!(o.isMesh||o.isSprite)||o.__t3)return;let p=o;while(p){if(keep.has(p))return;p=p.parent;}if(o.__toon||o.userData.frames)return;
    BX.setFromObject(o);if(BX.isEmpty())return;const cx=(BX.min.x+BX.max.x)/2,cz=(BX.min.z+BX.max.z)/2;if(!inB(Z,cx,cz,PAD))return;L.push(o);});
  scene.scale.x=sx;scene.updateMatrixWorld(true);return L;}
function hide(o,Z){o.traverse(c=>c.layers.disableAll());o.__t3=1;Z.hidden.push(o);}
function build(z){const B=ZONE_B(z),CX=Math.round((B.x1+B.x2)/2),CZ=Math.round((B.z1+B.z2)/2),Z={z,B,CX,CZ,hidden:[],trees:[]};TOWN3D.zones[z]=Z;const t0=performance.now();
  // 1. read the old town: which ground cells are land (anything solid on top) and which are river; where the old trees stand
  BBS=typeof BB!=='undefined'?new Set(BB):null;
  const L=pieces(Z),solid=[];L.forEach(o=>{const k=look(o);if(k==='water'||k==='lawn')return;if(k==='tree'){BX.setFromObject(o);BX.getSize(SZ);const P=plantOf(o);Z.trees.push([(BX.min.x+BX.max.x)/2,(BX.min.z+BX.max.z)/2,SZ.y,TKIND[P.kind]||'pepper',Math.max(SZ.x,SZ.z)]);return;}if(o.isSprite||o.userData.frames||BBS&&BBS.has(o))return;if(o.isMesh)solid.push(o);});
  // lawns count as land too (they are replaced by the new ground)
  L.forEach(o=>{if(look(o)==='lawn')solid.push(o);});
  /* a few odd meshes cannot be raycast (no material slot for a group): leave them out */
  {const rt=new THREE.Raycaster();for(let i=solid.length-1;i>=0;i--){BX.setFromObject(solid[i]);rt.set(new THREE.Vector3((BX.min.x+BX.max.x)/2,BX.max.y+5,(BX.min.z+BX.max.z)/2),new THREE.Vector3(0,-1,0));try{solid[i].raycast(rt,[]);}catch(e){solid.splice(i,1);}}}
  const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),N=121,h=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=CX+(i-60),zz=CZ+(j-60);let land=false;
    if(inB(Z,x,zz,1)){rc.set(new THREE.Vector3(x,40,zz),dn);rc.far=60;const hit=rc.intersectObjects(solid,false)[0];land=!!(hit&&hit.point.y>WL+.02);}
    h.push(land?1.2:-1.4);}
  // bank: river cells next to land are a little shallower, so the water shades from the bank
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(h[k]>0)continue;if(h[k-1]>0||h[k+1]>0||h[k-N]>0||h[k+N]>0)h[k]=-.45;}
  // trees: merge old pieces that belong to one tree (canopy blobs), then one Tree Engine tree each, same spot and size
  const T=[];Z.trees.forEach(([x,zz,ht,k,w])=>{const n=T.find(t=>Math.hypot(t[0]-x,t[1]-zz)<.8);if(n){n[2]=Math.max(n[2],ht);return;}T.push([x,zz,ht,k,w]);});
  const doc={v:1,ver:1,town:z,name:z,sea:0,calm:true,keepPools:true,h,paths:[],roads:[],props:[],bld:[],culs:[],biz:[],veh:[],rail:[],
    /* sizes: the old sprite's height against the Tree Engine's own (about 7 units for a tree, 1.4 for a bush, at size 1) */
    trees:T.map(([x,zz,ht,k])=>({k,x:+(x-CX).toFixed(2),z:+(zz-CZ).toFixed(2),s:+Math.max(.25,Math.min(1.6,k==='bush'?ht/1.4:ht/7)).toFixed(2)})),
    fol:{tuft:0,flower:0,bush:0,tree:0},life:{gull:8,pelican:2,dolphin:2,boat:2,kayak:2,flock:2,butterfly:2}};
  Z.doc=doc;
  // 2. build it with the engines
  const grp=new THREE.Group();grp.name='town3d_'+z;grp.position.set(CX,0,CZ);scene.add(grp);grp.updateMatrixWorld(true);Z.grp=grp;
  const gq=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase();
  Z.I=IslandMap.create({doc,parent:grp,cs:1,bscale:.75,merge:true,weld:false,lifeNear:gq.startsWith('h')?50:34,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding,heightMap:hm,
    fol:{mix:null,radius:gq.startsWith('l')?14:20},lifeScale:gq.startsWith('l')?.1:gq.startsWith('m')?.2:.4,waterLevel:WL,searocks:false});
  grp.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;o.__t3=1;if(o.isMesh)o.receiveShadow=true;});
  /* small ground plants off, like Rottnest's builder look: no tufts or reeds poking through the old pavements */
  try{const F=Z.I.E&&Z.I.E.fol;if(F&&F.setLayer)['tufts','flowers','wildflowers','reeds','heath','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});
    const Tr=Z.I.E&&Z.I.E.terr;if(Tr&&Tr.setLayer){try{Tr.setLayer('pebbles',false);}catch(e){}try{Tr.setLayer('detail',true);}catch(e){}}}catch(e){}
  try{if(typeof WaterSea!=='undefined'){Z.sea=WaterSea.create({renderer,scene,camera,heightAt:(x,zz)=>Z.I.heightAt(x-CX,zz-CZ),bounds:{x0:CX-60,z0:CZ-60,w:120,h:120},heightRes:[384,384],ground:null,level:WL,run:0,wetScale:.3,size:120,meshSize:150});
    Z.sea.mesh.name='seaTown3d_'+z;Z.sea.mesh.visible=false;Z.sea.mesh.__t3=1;}}catch(e){console.warn('town3d sea',e);}
  // 3. switch the replaced old pieces off
  L.forEach(o=>{const k=look(o);if(k)hide(o,Z);});
  Z.ms=Math.round(performance.now()-t0);Z.done=true;
  console.log('TOWN3D '+z+': '+T.length+' trees, land '+h.filter(v=>v>0).length+'/'+h.length+' cells, hid '+Z.hidden.length+' old pieces, '+Z.ms+' ms');
  try{toast('🧪 '+({cbd:'Perth CBD',sp:'South Perth',freo:'Fremantle'}[z]||z)+' 3D (Look Lab)',3);}catch(e){}}
// the river: the old water layers hide while the camera is in the town, the engine's water draws in the game's sea pre-pass
const OLDW=()=>[typeof water!=='undefined'?water:null,typeof sparkWater!=='undefined'?sparkWater:null,typeof shore!=='undefined'?shore:null,typeof foam!=='undefined'?foam:null,typeof waves!=='undefined'?waves:null,typeof SEA3!=='undefined'?SEA3.sea:null].filter(Boolean);
const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();let cur=null;
function pre(){const zq=zoneOf(camTarget.x),Z=TOWN3D.zones[zq];const on=Z&&Z.done&&Z.sea?Z:null;
  if(on!==cur){if(cur&&cur.sea)cur.sea.mesh.visible=false;OLDW().forEach(o=>{if(on){if(o.__t3v===undefined)o.__t3v=o.visible;o.visible=false;}else if(o.__t3v!==undefined){o.visible=o.__t3v;o.__t3v=undefined;}});cur=on;if(on)on.sea.mesh.visible=true;}
  if(!on)return;OLDW().forEach(o=>{o.visible=false;});
  try{sd.copy(sun.position).sub(sun.target.position);sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);on.sea.setSun(sd,sc,sk);}catch(e){}
  on.sea.mesh.position.set(Math.round(camTarget.x),0,Math.round(camTarget.z));on.sea.pre(performance.now()/1000);}
(function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){}};})();
const tS=performance.now();
(function loop(){requestAnimationFrame(loop);let zq;try{zq=zoneOf(camTarget.x);}catch(e){return;}
  if(ZS.includes(zq)&&!TOWN3D.zones[zq]&&typeof ISL!=='undefined'&&ISL.done){try{build(zq);}catch(e){console.error('town3d',e);TOWN3D.zones[zq]={failed:String(e)};}}
  for(const k in TOWN3D.zones){const Z=TOWN3D.zones[k];if(!Z.done)continue;const on=k===zq;Z.grp.visible=on;if(!on)continue;
    const t=(performance.now()-tS)/1000,nt=typeof NIGHT!=='undefined'?NIGHT:0;try{Z.I.update(t,camTarget.x-Z.CX,camTarget.z-Z.CZ,{push:[player.x-Z.CX,player.z-Z.CZ],reveal:[player.x-Z.CX,player.z-Z.CZ,2.6],night:nt});}catch(e){}
    if(t-(Z.lh||0)>3){Z.lh=t;pieces(Z).forEach(o=>{if(look(o))hide(o,Z);});}}})();
})();
