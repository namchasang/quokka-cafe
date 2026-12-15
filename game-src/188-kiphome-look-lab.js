// ---------- Kip's Home by the café (Paul, 14 Dec 2026: 'เพิ่มบ้าน "Kip's Home" ใกล้คาเฟ่บน Rottnest เป็น Look Lab โดย shed ที่ฟาร์มยังอยู่ที่เดิม') ----------
// A second door to the same Quokka Shed room: a little cottage on free Rottnest land near the café, built by the Garden Engine like the
// farm's shed and dressed with the same Outside look (S.shedLook, rebuilt on QSHED.onLook). '🏠 Kip’s Home' at its door enters the room
// (QSHED.exitTo sends Kip back here on leaving; the farm door still leads back to the farm). Solid, keeps foliage off (IBMAP.keepClear),
// rebuilt after IBMAP.reload. The spot is saved for the Island Builder as game piece gp_home (move/turn only there; IBMAP.gp reads it back).
// Look Lab: KIPHOME_LIVE=false, ?kiphome (remembered qc-kiphome, ?nokiphome clears). window.__KIPHOME
var KIPHOME_LIVE=true;
(()=>{const Q=location.search+location.hash;try{if(/[?&#]nokiphome\b/.test(Q))localStorage.removeItem('qc-kiphome');else if(/[?&#]kiphome\b/.test(Q))localStorage.setItem('qc-kiphome','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-kiphome')==='1';}catch(e){}
  if(!(KIPHOME_LIVE||lab)||typeof QSHED==='undefined'||!QSHED.on)return;
  const H=window.__KIPHOME={PREF:[68,-6.4],g:null,x:0,z:0,r:0,W:QSHED.HW,D:QSHED.HD};let E=null,signM=null;
  const onRoad=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.7);}catch(e){return false;}};
  const inland=(x,z)=>{try{return IBMAP.landD(x,z)>3.5;}catch(e){return false;}};
  const nearTree=(x,z)=>{try{const m=IBMAP.toMap(x,z);return (IBMAP.doc.trees||[]).some(t=>Math.hypot(t.x-m[0],t.z-m[1])<2.4);}catch(e){return false;}};
  const hitCol=(x,z)=>{for(const c of colliders)if(x>c.x1-1&&x<c.x2+1&&z>c.z1-1&&z<c.z2+1)return true;try{const m=IBMAP.toMap(x,z);if(IBMAP.I&&IBMAP.I.solidAt&&IBMAP.I.solidAt(m[0],m[1],1.2))return true;}catch(e){}return false;};
  /* footprint plus the front yard (fence/porch) must be free */
  const okAt=(x,z)=>{for(let i=-3;i<=3;i++)for(let j=-2;j<=4;j++){const px=x+i*.8,pz=z+j*.9;if(hitCol(px,pz)||onRoad(px,pz)||!inland(px,pz))return false;}return !nearTree(x,z);};
  function spot(){{const q=IBMAP.gp&&IBMAP.gp('gp_home');if(q)return[q.x,q.z,q.r,1];}
    /* Paul's spot (14 Dec 2026: 'ย้าย shed มาไว้ตรงที่ kip ยืน'): the open lawn south of the path, in front of Marlo's van
       (map ~68,-6.4); builder trees may stand close (foliage is cleared round it) but no road, path, collider or water */
    {const P=H.PREF;for(const[dx,dz]of[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[3,0],[-3,0],[0,3]]){try{const g=IBMAP.toGame(P[0]+dx,P[1]+dz);const x=g[0],z=g[1];
      let ok=true;for(let i=-3;i<=3&&ok;i++)for(let j=-2;j<=4;j++){const px=x+i*.8,pz=z+j*.9;if(hitCol(px,pz)||onRoad(px,pz)||!inland(px,pz)){ok=false;break;}}if(ok)return[x,z,0,0];}catch(e){}}}
    /* café-local candidates beside and a little behind the café first, then rings further out */
    const C=[[-9,1.5],[9,1.5],[-10,-2],[10,-2],[-11,4],[11,4],[-8,-6],[8,-6],[-13,0],[13,0],[0,-10],[-6,-10],[6,-10]];
    for(const[a,b]of C){const p=IW(a,b);if(okAt(p.x,p.z))return[p.x,p.z,0,0];}
    const o=IW(0,0);for(let r=12;r<=26;r+=2)for(let k=0;k<20;k++){const t=k/20*6.283;const x=o.x+Math.cos(t)*r,z=o.z+Math.sin(t)*r;if(okAt(x,z))return[x,z,0,0];}return null;}
  function sign(L2){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=L2.door;x.fillRect(0,0,256,64);x.fillStyle='#fff3d6';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('KIP’S HOME',128,34);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(-.1,2.38,H.D/2+.12);m.scale.x=-1;/* the island scene is mirrored */return m;}
  function clearCol(){for(let i=colliders.length-1;i>=0;i--)if(colliders[i].kiphome)colliders.splice(i,1);}
  function build(){try{if(!IBMAP.done)return false;}catch(e){return false;}
    if(!E)try{E=GARDEN_ENGINE.create({gammaOut:true,detail:true,quality:typeof GFX!=='undefined'&&GFX==='low'?0:1});}catch(e){return false;}
    if(H.g){scene.remove(H.g);H.g=null;}clearCol();
    const sp=spot();if(!sp)return true;const[x,z,r,fromDoc]=sp;H.x=x;H.z=z;H.r=r;
    const L2=QSHED.look?QSHED.look():{wall:'#e9dcc0',roof:'#7a8b8c',trim:'#fff',door:'#6a8f6a'};
    const g=new THREE.Group();g.name='kips-home';
    const sh=E.prop('shed',{w:H.W,d:H.D,h:2.2,door:1.2,home:true,shelf:false,col:L2.wall,roof:L2.roof,roofType:L2.roofType,trim:L2.trim,win:L2.win,shutters:L2.shutters,doorCol:L2.door,porch:L2.porch,seed:43});g.add(sh);
    /* no KIP’S HOME sign (Paul, 15 Dec 2026: 'เอาป้าย kip home ออก') */
    const hw=H.W/2+.3,z0=H.D/2+.3,z1=H.D/2+2.4;
    if(L2.fence){const st=L2.fence==='picket'?'picket':'rustic';[[[-hw,z0],[-hw,z1],[-.95,z1]],[[.75,z1],[hw,z1],[hw,z0]]].forEach((ln,i)=>g.add(E.prop('fence',{lines:ln,style:st,col:st==='picket'?L2.trim:undefined,seed:80+i})));}
    if(L2.flowers){g.add(E.prop('flowers',{lines:[[-hw+.35,z1-.4],[-1.2,z1-.4]],seed:90}));g.add(E.prop('flowers',{lines:[[1.0,z1-.4],[hw-.35,z1-.4]],seed:91}));}
    else{g.add(E.prop('flowers',{lines:[[-hw+.2,H.D/2+.35],[-1.0,H.D/2+.35]],seed:92}));g.add(E.prop('pot',{seed:93}).translateX(1.2).translateZ(H.D/2+.5));}
    let gy=0;try{gy=Math.min(groundY(x-1.5,z-1),groundY(x+1.5,z-1),groundY(x-1.5,z+1),groundY(x+1.5,z+1),groundY(x,z));}catch(e){}
    g.position.set(x,gy,z);g.rotation.y=r;g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(g);H.g=g;
    const c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r)),hx=(H.W/2+.15)*c+(H.D/2+.15)*s,hz=(H.W/2+.15)*s+(H.D/2+.15)*c;colliders.push({x1:x-hx,x2:x+hx,z1:z-hz,z2:z+hz,kiphome:1});
    try{IBMAP.keepClear&&IBMAP.keepClear(x,z,4.2);}catch(e){}
    if(!fromDoc)try{IBMAP.gpSave('gp_home',x,z,r);}catch(e){}
    return true;}
  /* the door is on the house's local +z side */
  const door=()=>{const d=H.D/2+.95;return{x:H.x+Math.sin(H.r)*d,z:H.z+Math.cos(H.r)*d};};
  function go(){const d=door();QSHED.exitTo={go:()=>{const q=door();player.x=q.x;player.z=q.z+.3;player.bike=false;}};
    try{QSHED.enter();}catch(e){console.warn('kiphome',e);}}
  H.go=go;H.door=door;H.build=build;
  QSHED.onLook=(f=>()=>{try{f&&f();}catch(e){}if(H.g)build();})(QSHED.onLook);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(H.g&&!VISIT&&zoneOf(player.x)==='island'){const d=door();T.push({x:d.x,z:d.z,r:1.6,label:'🏠 Kip’s Home · bed, kitchen, decorate',act:go});}}catch(e){}return T;};
  let n=0;(function wait(){if(typeof running!=='undefined'&&running&&(n>8||!window.__CHAMMOCK||window.__CHAMMOCK.g)&&build())return;if(++n<400)setTimeout(wait,1000);})();
  try{const r0=IBMAP.reload;if(r0)IBMAP.reload=function(){if(H.g){scene.remove(H.g);H.g=null;}clearCol();const ret=r0.apply(this,arguments);n=0;setTimeout(function w(){if(build())return;if(++n<200)setTimeout(w,1000);},1500);return ret;};}catch(e){}
})();
