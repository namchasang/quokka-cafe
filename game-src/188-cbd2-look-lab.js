// ---------- Perth CBD rebuilt as an engine map module (Look Lab ?cbd2, also with ?edges; Paul, 13 Dec 2026:
// 'สร้าง perth CBD ใหม่โดยใช้ engine ดึงตึก สิ่งปลูกสร้างมาจาก asset ที่มีอยู่แล้ว') ----------
// A new map module (zone 'cbd2', centre x 3790) made like Brick Town: the ground (Terrain Engine: Kings Park lawns, the foreshore),
// the Swan River (Water Sea Engine), the streets (Road Engine: Riverside Drive, St Georges Terrace, Wellington Street, Barrack and
// William Streets, with kerbs and footpaths, and Vehicle Engine cars driving them), trees (Tree Engine, one where every old tree stood),
// townsfolk on the footpaths (Life Engine), paved blocks and the Barrack St Jetty. The buildings and landmarks are the game's existing
// Perth CBD assets (office towers, Hay Street shops, the bell tower, the quay sculpture, the station front, every city-detail piece):
// each one is cloned from the old city into the new map at the same place (geometry and pixel skins shared, so it is cheap),
// while the old flat ground, roads, river and lawns are left behind.
// Way in (lab): Perth Station's access gate opens (rail2 townLock off for 'cbd' while the lab is on) and anyone landing in the old
// city is moved to the same spot in the new one; '🚉 Perth Station · trains' at the station front, '⛴️ Ferry' on the jetty.
// CBD2_LIVE=false; window.__CBD2.
var CBD2_LIVE=false;
const CBD2={live:CBD2_LIVE,on:(CBD2_LIVE||/[?&#](cbd2|edges)\b/.test(location.search+location.hash))&&typeof EDGES!=='undefined'&&EDGES.on,CX:3790,DX:3790-650};
window.__CBD2=CBD2;
if(CBD2.on)(()=>{try{
  const DX=CBD2.DX,OB=typeof CBDB!=='undefined'?CBDB:{x1:598,x2:702,z1:-27,z2:24};
  const RIV=12,inlet=(lx,lz)=>lx>-10&&lx<10&&lz>6.4;/* the river south of Riverside Drive; Elizabeth Quay's inlet */
  const STN=[30,-23.5];
  /* car streets (centre line, carriageway half width 1.5 + kerb) and a test for 'stands on the carriageway' */
  const ROADS=[{pts:[[-29,-3.2],[47.5,-3.2]],type:'street',hw:1.5},{pts:[[-29,-21.9],[20,-21.9]],type:'lane',hw:1.2}];/* the top one is a narrow lane between the shops and the station's lamps, ending before the station forecourt */
  const onRoad=(x0,z0,x1,z1,m)=>ROADS.some(r=>{const [a,b]=r.pts;return x1>a[0]-.2&&x0<b[0]+.2&&z1>a[1]-r.hw-(m||0)&&z0<a[1]+r.hw+(m||0);});
  CBD2.ROADS=ROADS;CBD2.onRoad=onRoad;/* in front of Perth Station (old 680,-27.5) */
  const effVis=o=>{for(let n=o;n&&n!==scene;n=n.parent){const v=n.__ioH?n.__io:n.__farHid?true:n.visible;if(!v)return false;}return true;};
  const BX=new THREE.Box3(),SZ=new THREE.Vector3(),TM=new THREE.Matrix4();
  let solidsN=0,clonedN=0;
  const C=EDGEMAP.make({id:'cbd2',cx:CBD2.CX,half:60,title:'Perth CBD',eb:'The city by the river',bg:'#8a9aa8',sea:true,WL:-.7,
    palette:{g0:'#5f8a3a',g1:'#6e9644',g2:'#7aa04c',g3:'#86a856',g4:'#92b05e',dry:'#a8a868',path:'#c8c0b0',pathE:'#a8a090',gravel:'#b0a894',rock:'#9a948a'},
    arrive:STN,note:'Perth Station for the trains, Barrack St Jetty for the ferry.',
    hAt:(lx,lz)=>{if(lz>RIV+2.5||inlet(lx,lz+2))return -1.6;if(lz>RIV||inlet(lx,lz))return .1;return 2+(lx<-40?(-40-lx)*.06:0);},
    walk:(lx,lz)=>lz>-30&&lz<RIV+.6&&lx>-56&&!(inlet(lx,lz-.4)&&!(lx>-.9&&lx<.9)),
    paths:[{pts:[[-48,10.2],[50,10.2]],w:1.6},{pts:[[-28,-5.4],[50,-5.4]],w:1.2},{pts:[[-28,-13.5],[50,-13.5]],w:2},{pts:[[-28,-.8],[50,-.8]],w:1.2},{pts:[[-44,-20],[-44,6]],w:1.4}],
    trees:[],fol:{tuft:.15,flower:.3,bush:.2,tree:0},life:{walker:14,jogger:4,cyclist:3,gull:6,pelican:2,dolphin:1,boat:2,kayak:1,flock:2,butterfly:2},
    keepOut:(x,z)=>x>-30&&z<RIV-.5,
    build:(R,C)=>{
      /* paved city blocks (under the cloned buildings), the foreshore stays lawn */
      {const t=C.tex(128,128,(x)=>{x.fillStyle='#cfc8ba';x.fillRect(0,0,128,128);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(38,10%,${74+((i*7+j*3)%5)*2}%)`;x.fillRect(i*16+1,j*16+1,14,14);}},40,18);
        const m=new THREE.Mesh(new THREE.PlaneGeometry(80,36),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(11,.008,-8.5);m.receiveShadow=true;R.add(m);}
      /* streets (Road Engine) and traffic (Vehicle Engine) */
      try{const RG=new THREE.Group();R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:()=>0,smooth:true,gammaOut:true});
        /* Overlap check (Paul, 13 Dec 2026): the old city's own street plan wins. The old Hay St / Murray St links at x -10.9 and 17.3 are
           pedestrian malls (bollards across both ends), the riverside has kiosks with pergola posts, the bell tower and the quay sculpture,
           so only two car streets stay: the city street between the shopfronts and the quay (z -3.2) and a lane by the station (z -21.9). */
        ROADS.forEach(r=>N.road(r.pts,{type:r.type,footpath:r.type==='street'}));
        N.build();C.N=N;RG.traverse(o=>{o.__pxSkip=1;});
        ['sedan','taxi','ute','citybus','suv'].forEach((k,i)=>{const v=C.veh(k,0,0,{});try{if(v)C.V.drive(v,N,{road:i%ROADS.length,t:(i*.37)%1,dir:i%2?1:-1,speed:k==='citybus'?2.2:3});}catch(e){}});}catch(e){console.warn('cbd2 roads',e);}
      /* the Barrack St Jetty and a quay wall along the river */
      {const m=C.planks(2.6,9,'#b48a5a','#6e4e2e');C.bx(R,2.6,.2,9,m,19.5,.02,15.6);C.deck(18.2,RIV-.5,20.8,20.2,.12);
        for(let z=12.5;z<20;z+=1.5)[18.3,20.7].forEach(x=>C.cy(R,.1,1.6,'#5e4430',x,-.7,z));
        for(let x=-50;x<52;x+=4)if(!(x>-12&&x<10))C.bx(R,4.1,1,1,'#b8b2a4',x+2,-.45,RIV+.4);
        C.veh('ferry',23.6,17,{rot:Math.PI/2});}
      /* the city's own buildings and landmarks: cloned from the game's existing Perth CBD */
      const keep=new Set();try{TOON.list.forEach(e=>e.g&&keep.add(e.g));}catch(e){}try{keep.add(player.mesh);}catch(e){}
      try{if(typeof SPEED!=='undefined'&&SPEED.restoreAll)SPEED.restoreAll();}catch(e){}
      const BBS=typeof BB!=='undefined'?new Set(BB):new Set();const AG=new THREE.Group();AG.name='cbd2Assets';R.add(AG);AG.position.set(-CBD2.CX,0,0);/* clones keep world coords + DX */
      const sx=scene.scale.x;scene.scale.x=1;scene.updateMatrixWorld(true);const trees=[];
      scene.traverse(o=>{if(!(o.isMesh||o.isSprite))return;for(let p=o;p;p=p.parent){if(keep.has(p)||p===C.T.G||p.__t3||p.__edge)return;}
        if(o.userData&&o.userData.frames||o.__toon)return;BX.setFromObject(o);if(BX.isEmpty())return;const cx=(BX.min.x+BX.max.x)/2,cz=(BX.min.z+BX.max.z)/2;
        if(cx<OB.x1||cx>OB.x2||cz<OB.z1||cz>OB.z2)return;BX.getSize(SZ);/* visibility is not read: the island-only and speed passes hide the whole old city while Kip is elsewhere */
        if(o.isSprite||BBS.has(o)){if(SZ.y>1.3&&SZ.y<14)trees.push([cx-650,cz,SZ.y]);return;}
        if(SZ.y<.25&&BX.max.y<.32)return;/* flat: ground paint, roads, pavements, lawns, river */if(SZ.y<.65&&SZ.x*SZ.z>80&&BX.max.y<.3)return;
        if(Math.abs(cx-650)>49.5&&SZ.y<1.5&&Math.min(SZ.x,SZ.z)<.8&&Math.max(SZ.x,SZ.z)>4){CBD2.skipped=(CBD2.skipped||0)+1;return;}/* the old city's white boundary rails: the new map runs on past them */
        let dz=0;if(o.geometry&&o.geometry.type==='TorusGeometry'&&Math.abs(cx-650)<3&&cz>-4&&cz<6)dz=3.2;/* the quay sculpture stood on the kerb of the city street */
        else if(onRoad(BX.min.x-650,BX.min.z,BX.max.x-650,BX.max.z)&&SZ.y>.3){(CBD2.offRoad=CBD2.offRoad||[]).push([+(cx-650).toFixed(1),+cz.toFixed(1)]);return;}/* nothing else stands in the street */
        const m=o.clone(false);m.matrixAutoUpdate=false;TM.makeTranslation(DX,0,dz);m.matrix.copy(TM.multiply(o.matrixWorld));m.visible=true;if(!m.layers.mask)m.layers.set(0);/* the old city's pieces are switched off by layer while Kip is elsewhere */m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.__pxSkip=1;m.__islKeep=1;AG.add(m);clonedN++;
        if(SZ.y>1&&SZ.x*SZ.z>2&&SZ.x*SZ.z<1200){C.solid(BX.min.x-650+.05,BX.min.z+dz+.05,BX.max.x-650-.05,BX.max.z+dz-.05);solidsN++;}});
      scene.scale.x=sx;scene.updateMatrixWorld(true);
      /* one Tree Engine tree per old tree (canopy blobs of one tree merged) */
      try{const T=[];trees.forEach(([x,z,h])=>{if(onRoad(x-.6,z-.6,x+.6,z+.6,.3))return;const n=T.find(t=>Math.hypot(t[0]-x,t[1]-z)<1);if(n){n[2]=Math.max(n[2],h);return;}T.push([x,z,h]);});
        if(typeof TreeEngine!=='undefined'){const E=TreeEngine.create({gammaOut:true});T.forEach(([x,z,h],i)=>{try{E.plant(['pep','gum','fig'][i%3],x,0,z,i+3,Math.max(.4,Math.min(1.5,h/7)));}catch(e){}});const g=E.build();g.traverse(o=>{o.__pxSkip=1;o.castShadow=true;});R.add(g);C.TE=E;}
        C.trees=T.length;}catch(e){console.warn('cbd2 trees',e);}
      console.log('CBD2: cloned '+clonedN+' city pieces, '+solidsN+' solids, '+(C.trees||0)+' trees, '+(CBD2.skipped||0)+' boundary rails skipped, '+((CBD2.offRoad||[]).length)+' road blockers left out '+JSON.stringify(CBD2.offRoad||[]));},
    tick:(dt,t,C)=>{try{C.TE&&C.TE.update(t);}catch(e){}},
    targets:(TT,C)=>{TT.push({x:C.CX+STN[0],z:STN[1]-1.6,r:1.8,label:'🚉 Perth Station · trains',act:()=>{try{RAIL2.enter('cbd');}catch(e){toast('Trains soon',1.5);}}});
      TT.push({x:C.CX+19.5,z:19.2,r:1.8,label:'⛴️ Ferry · Rottnest Island',act:()=>openTravel('⛴️ Barrack St Jetty','Perth CBD',[{id:'cbdisl',name:'Rottnest Island · Thomson Bay',note:'Down the river and out to sea',fare:(HUBS.ferry&&HUBS.ferry.fare)||8,btn:'Board',ride:()=>hubGo('ferry','island')}],'')});}});
  CBD2.C=C;
  /* registry: the CBD module is this new map while the lab is on */
  try{window.__WORLD&&__WORLD.add({id:'cbd',zone:'cbd2',status:CBD2.live?'live':'lab',lab:'?cbd2',engines:['islandmap','terrain','road','vehicle','trees','life','sea','props','old-city-assets']});}catch(e){}
  /* ways in: Perth Station's gate opens, and anyone landing in the old city steps into the new one at the same spot */
  (function wrap(){if(typeof RAIL2==='undefined'||!RAIL2.townLock){setTimeout(wrap,600);return;}const t0=RAIL2.townLock;RAIL2.townLock=k=>k==='cbd'?null:t0(k);})();
  setInterval(()=>{try{if(!running||transit||VISIT)return;if(zoneOf(player.x)!=='cbd')return;const x=player.x+DX,z=Math.min(player.z,RIV-1);
      try{tripEnsure('cbd2');}catch(e){}const f=C.K.walk(x,z)?[x,z]:[C.CX+STN[0],STN[1]];player.x=f[0];player.z=f[1];try{player.mesh.position.set(f[0],groundY(f[0],f[1]),f[1]);}catch(e){}updateCamera(0,true);}catch(e){}},300);
  (function drop(){if(!/[?&#]cbd2\b/.test(location.search+location.hash))return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&!CBD2.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){CBD2.went=1;EDGES.hop(C.CX+STN[0],STN[1],'Perth CBD','cbd2');return;}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('cbd2',e);}})();
