// ---------- Old-island businesses off Rottnest (Paul, 5 Dec 2026: 'ลบของจากระบบเก่า เช่น ร้านไอติม ร้านเช่าจักรยาน จักรยานแบบเก่าที่จอดอยู่') ----------
// The Rotto Scoops ice-cream caravan (with its cone and seller), Kip's Pedal Hire shed (with its parked bikes), their "for sale" posts,
// colliders and tap targets, the old pixel cyclists on hired bikes, and the "Island entrepreneur" goal are gone from the island: the
// Island Builder has its own gelato kiosk, bike hire and businesses. Players who already bought them keep the income: the tills are
// paid into their coins automatically. ?oldbits brings everything back.
var OLDBITS_OFF=true;
if(OLDBITS_OFF&&!/[?&#]oldbits\b/.test(location.search+location.hash)&&typeof bizMesh!=='undefined')(()=>{
  const IDS=['ice','bikes'];
  function gone(){IDS.forEach(id=>{const m=bizMesh[id];if(!m)return;[m.g,m.sale].concat(m.extra||[]).forEach(o=>{if(o&&o.parent)o.parent.remove(o);});});}
  gone();if(typeof applyBiz==='function'){const _a=applyBiz;applyBiz=function(){const r=_a.apply(this,arguments);gone();return r;};}
  /* their colliders */
  try{IDS.forEach(id=>{const L=LOTS[id];colliders.forEach(c=>{const cx=(c.x1+c.x2)/2,cz=(c.z1+c.z2)/2;if(Math.abs(cx-L.x)<.8&&Math.abs(cz-L.z)<1.1&&c.x2-c.x1<4)c.x1=c.x2=c.z1=c.z2=1e9;});});}catch(e){}
  /* their tap targets */
  const near=(t,id)=>{const L=LOTS[id];return L&&Math.hypot(t.x-L.x,t.z-(L.z+1.25))<.5;};
  const _bt=buildTargets;buildTargets=function(){return _bt.apply(this,arguments).filter(t=>!IDS.some(id=>near(t,id)));};
  /* the old pixel cyclists on hired bikes */
  if(typeof spawnRider==='function')spawnRider=function(){};
  setInterval(()=>{try{if(typeof riders!=='undefined')riders.forEach(r=>{if(r.m&&r.m.parent)r.m.parent.remove(r.m);});}catch(e){}},2000);
  /* the goal that asked to buy them */
  if(typeof QUESTS==='function'){const _q=QUESTS;QUESTS=function(){return _q.apply(this,arguments).filter(q=>q.id!=='biz');};}
  /* owners keep earning: tills go straight into coins */
  setInterval(()=>{try{if(!running||typeof S==='undefined'||!S.biz)return;if(S.track==='biz')S.track=null;let v=0;IDS.forEach(id=>{const b=S.biz[id];if(b&&b.own&&b.till>0){v+=b.till;b.till=0;}});if(v){S.coins+=v;try{save();}catch(e){}}}catch(e){}},30000);
  /* the old island's boats (they sail the old routes, straight across the new beaches) (Paul, 5 Dec 2026: 'เรือวิ่งขึ้นฝั่ง');
     the island map's own Vehicle Engine boats and the Life Engine's boats and kayaks stay */
  setInterval(()=>{try{if(typeof WEST==='undefined'||!WEST.boats)return;const isl=zoneOf(player.x)==='island';WEST.boats.forEach(b=>{const g=b&&(b.g||b);if(!g||!g.isObject3D)return;
      if(isl&&g.visible){g.visible=false;g.__obHid=1;}else if(!isl&&g.__obHid){g.visible=true;g.__obHid=0;}});}catch(e){}},1000);
  /* South Perth starts at x 100, just past the island's west end: its jetty slabs and riverside things showed in the sea off the end
     of Rottnest (Paul, 5 Dec 2026: 'ซ้ายสุดของ map มีแท่งขาวๆ อยู่ในทะเล'). On the island, anything standing past x 99 is hidden, and
     shown again when Kip leaves the island. */
  const B=new THREE.Box3(),V=new THREE.Vector3(),SZ=new THREE.Vector3();
  setInterval(()=>{try{if(!running)return;const isl=zoneOf(player.x)==='island';scene.children.forEach(o=>{if(o.isLight||o.isCamera||o.__islKeep)return;
      if(isl){const live=Math.abs(o.position.x)+Math.abs(o.position.z)>.01;/* things that move (ferries...) use their position, baked meshes their box */
        if(o.__farHid){if(live&&o.position.x<=99){o.__farHid=0;o.visible=true;}return;}if(!o.visible)return;if(live){if(o.position.x>99&&o.position.x<260){o.visible=false;o.__farHid=1;}return;}if(o.__cxk===undefined){try{B.setFromObject(o);if(B.isEmpty()){o.__cxk=null;return;}B.getCenter(V);B.getSize(SZ);V.applyMatrix4(new THREE.Matrix4().copy(scene.matrixWorld).invert());/* the island scene is mirrored: back to scene space */o.__cxk=(SZ.x>40||SZ.z>40)?null:V.x;}catch(e){o.__cxk=null;}}
        if(o.__cxk!=null&&o.__cxk>99&&o.__cxk<260){o.visible=false;o.__farHid=1;}}
      else if(o.__farHid){o.__farHid=0;o.visible=true;}});}catch(e){}},2500);
  /* loose old-island slabs standing in the sea off the west end (two white boxes on a post at about x 92, z 20) */
  let seaDone=false;setInterval(()=>{if(seaDone)return;try{if(!IBMAP.done||zoneOf(player.x)!=='island')return;}catch(e){return;}seaDone=true;
    try{const inv=new THREE.Matrix4().copy(scene.matrixWorld).invert(),B=new THREE.Box3(),V=new THREE.Vector3(),SZ=new THREE.Vector3(),c=IW(0,0);let n=0;
      scene.children.slice().forEach(o=>{if(!o.isMesh||!o.visible||o.__islKeep||!o.geometry||o.geometry.type!=='BoxGeometry')return;B.setFromObject(o);if(B.isEmpty())return;B.getSize(SZ);if(Math.max(SZ.x,SZ.z)<1.5||Math.max(SZ.x,SZ.z)>12)return;
        B.getCenter(V);V.applyMatrix4(inv);if(V.x>99||Math.hypot(V.x-c.x,V.z-c.z)<35)return;/* never near Kip's café and its jetty */const m=IBMAP.toMap(V.x,V.z);if(IBMAP.I.kindAt(m[0],m[1])!=='water')return;o.visible=false;o.__seaHid=1;n++;});
      window.__OLDBITS_SEA=n;}catch(e){console.warn('oldbits sea',e);}},3000);
})();
