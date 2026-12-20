// ---------- Serpentine camp dressed from the shop (Paul, 15 Dec 2026: 'ปรับ object อื่นเป็นจาก asset ที่ขายจริงใน decor shop ... เพื่อจูงใจให้คนเล่นเกมซื้อ') ----------
// Look Lab: ?campshop (also on with ?forest2); CAMPSHOP_LIVE=false; ?nocampshop = off; window.__CAMPSHOP.
// The camp's plain Camp Kit pieces are swapped for the very models the shop sells: Deco Kit campchair x4, picnic, bbqshelter, camploo,
// icebox (the food box) and a Deco Kit campfire ring under the engine's live flames; Marlo's motorhome is the Garage camper van and the
// quad bike is the Garage quad. The camp sign carries a '!!' mark, shown only while Kip stands within ~3 units of it, until he reads it: a short intro of the place that ends with the shop line.
(()=>{const CAMPSHOP_LIVE=true;const q=location.search+location.hash;
  if(typeof CAMPPARK==='undefined'||!CAMPPARK.on||typeof DECOKIT==='undefined'||/[?&#]nocampshop\b/.test(q))return;
  if(!(CAMPSHOP_LIVE||/[?&#](campshop|forest2)\b/.test(q)))return;
  const CS=window.__CAMPSHOP={done:false,mark:null,VAN_COL:'#7fc4b8',QUAD_COL:'#d9772f'};let DK=null;
  const skip=g=>g.traverse(o=>{o.__pxSkip=1;});
  /* a Deco Kit piece standing where a Camp Kit piece stood (same parent, spot and turn) */
  function swap(old,k,col,ry){if(!old)return null;const g=DK.build(k,col);if(!g)return null;g.position.copy(old.position);g.position.y=0;g.rotation.y=old.rotation.y+(ry||0);skip(g);old.parent.add(g);old.visible=false;return g;}
  /* Garage models, length along local x, centred, wheels on y 0 */
  function garage(ids,len,col,o2){const g=new THREE.Group();if(!window.__GARAGE||!__GARAGE.inst)return g;
    Promise.all(ids.map(id=>__GARAGE.inst(id,col,o2))).then(ms=>{const p=new THREE.Group();ms.forEach(m=>p.add(m));let bb=new THREE.Box3().setFromObject(p);const sz=bb.getSize(new THREE.Vector3());
      if(sz.z>sz.x)p.rotation.y=Math.PI/2;p.scale.setScalar(len/Math.max(sz.x,sz.z));p.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(p);const c=bb.getCenter(new THREE.Vector3());p.position.set(-c.x,-bb.min.y,-c.z);
      skip(p);g.add(p);}).catch(e=>console.warn('campshop model',e));return g;}
  function dress(){const CK=CAMPPARK.CK;if(!CK||!CK.PARTS||CS.done)return;CS.done=true;DK=DECOKIT.create({gammaOut:true});const P=CK.PARTS,PT=CK.POINTS;
    P.chairs.forEach(c=>swap(c,'campchair','#'+new THREE.Color(c.userData.col).getHexString()));
    swap(P.table,'picnic','#9a6c40');swap(P.bbq,'bbqshelter');swap(P.loo,'camploo');
    /* the food box keeps its group (the possum raid and its tap point read its place); it just looks like the shop's ice box */
    {const b=PT.box;b.children.forEach(c=>{c.visible=false;});const g=DK.build('icebox');skip(g);b.add(g);}
    /* campfire: the shop's stone ring and logs under the engine's own flames, sparks and light */
    {const f=PT.fire;f.children.forEach(c=>{if(c.isMesh&&c.geometry&&/Dodecahedron|Cylinder/.test(c.geometry.type))c.visible=false;});const g=DK.build('campfire');g.children.forEach(c=>{if(c.material&&c.material.isMeshBasicMaterial)c.visible=false;});skip(g);f.add(g);}
    /* Marlo's motorhome = the Garage camper van, on the same spot, as long as the old one */
    {const v=PT.van,ry=v.rotation.y;v.rotation.y=0;v.updateMatrixWorld(true);const s=new THREE.Box3().setFromObject(v).getSize(new THREE.Vector3());v.rotation.y=ry;const sc=CK.root.scale.x||1,len=Math.max(s.x,s.z)/sc;
      v.children.forEach(c=>{c.visible=false;});const ids=(window.__CAMPER&&__CAMPER.RIGS&&__CAMPER.RIGS.van.ids)||['van'];/* same size as Kip's van (Paul, 20 Dec 2026) */const kl=(window.__CAMPER&&__CAMPER.RIGS&&__CAMPER.RIGS.van.len)||5;const g=garage(ids,Math.min(len,kl/sc),CS.VAN_COL,{w:CS.VAN_COL,r:'#f4ecd8'});g.rotation.y=Math.PI;v.add(g);CS.van=g;}
    mark();}
  /* the quad bike is built the first time Kip is near: swap it when it shows up */
  function quad(){const Q=window.__ATV;if(!Q||!Q.g||Q.g.__cs)return;Q.g.__cs=1;Q.g.children.forEach(c=>{c.visible=false;});const g=garage(['quad'],1.55,CS.QUAD_COL);g.rotation.y=-Math.PI/2;Q.g.add(g);CS.quad=g;}
  /* '!!' over the camp sign until it has been read */
  function mark(){const CK=CAMPPARK.CK,c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.strokeStyle='#5a3d2b';x.lineWidth=8;x.beginPath();x.arc(64,64,54,0,6.283);x.fill();x.stroke();
    x.fillStyle='#d8432e';x.font='900 84px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!!',64,70);const t=new THREE.CanvasTexture(c);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(1.1,1.1,1);s.position.set(0,3.1,0);s.renderOrder=20;s.__pxSkip=1;CK.POINTS.sign.add(s);CS.mark=s;}
  const seen=()=>{try{return !!S.campSign;}catch(e){return true;}};
  function read(){say([{who:'Serpentine Falls Camp',text:'A quiet clearing in the tall forest, beside the creek and just below the falls.'},
      {who:'Serpentine Falls Camp',text:'Swim in the falls pool, fish the creek, toast a marshmallow at the fire and watch the stars after dark.'},
      {who:'Serpentine Falls Camp',text:'Tracks lead on to the Jarrah Forest, the Dam Lookout, the Scarp Lookout and the Park Entrance.'},
      {who:'Serpentine Falls Camp',text:'The camper van and the camping gear you see here can all be bought in the Shop.'},
      {who:'Serpentine Falls Camp',text:'Use them to decorate your home and café, and take the camper van on a road trip.'}],()=>{try{S.campSign=1;save&&save();}catch(e){}});}
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(zoneOf(player.x)!=='srp')return T;dress();quad();const CK=CAMPPARK.CK;if(!CK||!CS.done)return T;
      const r=CK.root,sg=CK.POINTS.sign,sx=r.position.x+sg.position.x*r.scale.x,sz=r.position.z+sg.position.z*r.scale.x,p=freeNear(sx,sz+.9);
      T.push({x:p[0],z:p[1],r:2,label:(seen()?'📖 ':'‼️ ')+'Serpentine Falls Camp · about this place',act:read});}catch(e){console.warn('campshop',e);}return T;};
  (function loop(){requestAnimationFrame(loop);const m=CS.mark;if(!m)return;let near=false;try{const CK=CAMPPARK.CK,r=CK.root,sg=CK.POINTS.sign;if(zoneOf(player.x)==='srp'){const sx=r.position.x+sg.position.x*r.scale.x,sz=r.position.z+sg.position.z*r.scale.x;near=Math.hypot(player.x-sx,player.z-sz)<(m.visible?3.8:3.2);}}catch(e){}
    m.visible=!seen()&&near;if(m.visible)m.position.y=3.1+Math.sin(performance.now()/260)*.12;})();
})();
