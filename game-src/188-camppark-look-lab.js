// ---------- Serpentine Falls camp (Look Lab ?camppark, Paul 23 Nov 2026: "เอาขึ้นเกมส์จริงใน map camppark") ----------
// The Stream & Falls Lab placed in the game as its own map (zone srp, x 1730..1850), built 100% by the Stream & Falls Engine
// (part 188-engine-streams.js, gammaOut): the scarp, streams from the ground's heights, cascades over granite into plunge pools,
// jarrah/marri forest, grass trees, ferns and sedges, grass tufts, leaf litter, gravel, pebbles and moss. The engine works in metres;
// the map uses it at 0.55 (trees 7-12 units, the biggest fall about 9 units high) so it sits at the game's scale.
// The Camp Kit (Camp Kit Engine, part 188-engine-campkit.js) stands on a levelled clearing the Stream & Falls Engine keeps free; Kip wades
// across the streams (Paul, 23 Nov 2026) but not into the deep plunge pools. With ?camppark Kip is taken there once the
// game runs; "Drive home" by the camp sign brings him back to the café. Graphics Low builds the lighter version (fewer tufts and stones).
var CAMPPARK_LIVE=true;/* live: Paul, 23 Nov 2026 'map สวยมากครับ ... ให้ขึ้นเกมส์ได้เลย'; players reach it through Marlo's fishing quest (part 188-campfish-quest.js) */
const CAMPPARK={on:CAMPPARK_LIVE||/[?&#]camppark\b/.test(location.search+location.hash),lab:/[?&#]camppark\b/.test(location.search+location.hash),F2:!/[?&#]noforest2\b/.test(location.search+location.hash)/* live 15 Dec 2026 ('map สวยแล้ว ขึ้นเกมได้ยัง'); ?noforest2 = the old camp look */,S:.55,CX:1790,CZ:0,E:null};
if(CAMPPARK.on&&typeof TRIPS!=='undefined'&&TRIP_ON&&typeof STREAMS_ENGINE!=='undefined'&&typeof CAMPKIT_ENGINE!=='undefined')(()=>{
  const k='srp',T=TRIPS[k]={x1:1730,x2:1850,z1:-45,z2:45,tour:null,name:'Serpentine Falls',title:'Serpentine Falls · camp',bg:'#5e7a3a'};
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:[CAMPPARK.CX,0],van:[CAMPPARK.CX-3,2],targets:null,tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CAMPPARK.CX,0,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:'Camping · Darling Scarp',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
  TRIP_BUILD[k]=function(G,K){const S=CAMPPARK.S,CX=CAMPPARK.CX,CZ=CAMPPARK.CZ;
    const lite=typeof GFX!=='undefined'&&GFX&&GFX.level==='low';
    /* the land: Stream & Falls Engine with a levelled camp clearing (Paul 23 Nov 2026: the Camp Kit goes on this map) */
    const E=CAMPPARK.E=STREAMS_ENGINE.create({gammaOut:true,lite,camp:{r:12},lush:CAMPPARK.F2,treeEngine:(CAMPPARK.F2&&window.TreeEngine)?window.TreeEngine.create({gammaOut:true,firBare:.42,firThin:.45}):null});E.root.scale.setScalar(S);E.root.position.set(CX,0,CZ);E.root.traverse(o=>{o.__pxSkip=1;});G.add(E.root);G.__pxSkip=1;
    /* mist round the map (Paul 23 Nov 2026: "พื้นที่นอก map เปลี่ยนจากฉากสีฟ้า เป็นหมอกเทาๆ ขาวๆ ให้ทึบมองไม่เห็น"): an opaque grey-white
       wall of mist just past the edge Kip can reach and mist ground outside (thin veils inside it looked like glass panels, so none) */
    {const H0=-20,H1=140,half=79*S,mk2=(hw,op)=>{const g=new THREE.PlaneGeometry(hw*2,H1-H0,1,8);const c=[],P=g.attributes.position;for(let i=0;i<P.count;i++){const t=(P.getY(i)+(H1-H0)/2)/(H1-H0);const v=new THREE.Color(0xc9ced2).lerp(new THREE.Color(0xf1f3f4),Math.min(1,t*1.6));c.push(v.r,v.g,v.b);}
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.FrontSide/* one-sided, facing in: when Kip walks to the edge the camera behind him is outside the wall and now sees through it (Paul, 5 Dec 2026: grey screen at the edge) */,transparent:op<1,opacity:op,depthWrite:op>=1}));};
      const mist=new THREE.Group();mist.name='campMist';mist.__pxSkip=1;G.add(mist);
      [[half+.6,1]].forEach(([r,op])=>{[[0,-1],[0,1],[1,0],[-1,0]].forEach(([dx,dz])=>{const m=mk2(r,op);m.position.set(CX+dx*r,(H0+H1)/2,CZ+dz*r);m.rotation.y=dx?(dx>0?-Math.PI/2:Math.PI/2):(dz>0?Math.PI:0);m.renderOrder=op<1?5:0;m.__pxSkip=1;mist.add(m);});});
      const fl=new THREE.Mesh(new THREE.RingGeometry(half,half*6,4,1,Math.PI/4),new THREE.MeshBasicMaterial({color:0xd3d7da,fog:false,side:THREE.DoubleSide}));fl.rotation.x=-Math.PI/2;fl.position.set(CX,-.5,CZ);fl.scale.set(1.414,1.414,1);fl.__pxSkip=1;mist.add(fl);}
    const L=(x,z)=>[(x-CX)/S,(z-CZ)/S],W=(lx,lz)=>[CX+lx*S,CZ+lz*S];
    const TB=new Map();E.trees.forEach(t=>{const kk=Math.floor(t[0]/6)+','+Math.floor(t[2]/6);(TB.get(kk)||TB.set(kk,[]).get(kk)).push(t);});
    const trunk=(lx,lz)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const A=TB.get((Math.floor(lx/6)+a)+','+(Math.floor(lz/6)+b));if(A)for(const t of A)if(Math.hypot(lx-t[0],lz-t[2])<.75)return true;}return false;};
    K.h=(x,z)=>{const [lx,lz]=L(x,z);return S*E.gAt(Math.max(-79,Math.min(79,lx)),Math.max(-79,Math.min(79,lz)));};
    /* the camp: Camp Kit Engine at the clearing (motorhome, tent, campfire, chairs, cooking, food box, picnic table, barbecue shelter,
       toilet, bin, sign, lantern, torch, blanket, snack basket) */
    const C0=E.camp||{x:0,z:0,y:E.gAt(0,0)};const CK=CAMPPARK.CK=CAMPKIT_ENGINE.create({gammaOut:true,sign:'Serpentine Falls Camp',camera});
    const [kx,kz]=W(C0.x,C0.z);CK.root.position.set(kx,S*C0.y,kz);CK.root.scale.setScalar(S);CK.root.traverse(o=>{o.__pxSkip=1;});G.add(CK.root);
    const P=(lx,lz)=>[kx+lx*S,kz+lz*S];const solid=CK.solids.map(([x,z,r])=>{const [a,b]=P(x,z);return[a,b,r*S+.15];});
    /* Kip: anywhere on the land, across the streams (he wades through), not into the deep plunge pools, up cliffs, through trunks or camp things */
    K.walk=(x,z)=>{const [lx,lz]=L(x,z);if(Math.abs(lx)>77||Math.abs(lz)>77)return false;if(!CAMPPARK.F2&&E.deepAt(lx,lz))return false;if(E.slopeAt(lx,lz)>1.05)return false;if(trunk(lx,lz))return false;
      for(const c of solid)if(Math.hypot(x-c[0],z-c[1])<c[2])return false;return true;};
    CAMPPARK.waterY=(x,z)=>{try{const [lx,lz]=L(x,z);return E.inWater(lx,lz)&&E.levelAt?S*E.levelAt(lx,lz):null;}catch(e){return null;}};/* surface height at a world spot (the quad floats on it) */
    const [ax,az]=P(-2.6,1.6);K.arrive=[ax,az];const [vx,vz]=P(-4.6,-2.2);K.van=[vx,vz];
    K.zone.labels=[[T.title,kx,kz-5,1]];SAFE_SPOTS[k]=[K.arrive];
    const _pa=new THREE.Vector3();K.tick=(dt,t)=>{E.update(dt);_pa.set(player.x,groundY(player.x,player.z)+.8,player.z);E.setCut(_pa,camera.position,0);/* Paul 28 Nov 2026: 'ไม่ต้องซ่อนต้นไม้แล้ว': every tree stays drawn */CK.tick(dt,typeof NIGHT!=='undefined'?NIGHT:0,camera);};
    /* swimming (Paul, 15 Dec 2026: 'ตอนอยู่ในน้ำให้ลอยแบบว่ายน้ำ'): in a stream or pool Kip floats at the surface, upright with only his head above the water, bobbing; set after the anime cast has placed him each frame */
    {let sw=0,tt=0;(function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);
      try{if(zoneOf(player.x)!=='srp'||(window.__ATV&&__ATV.on)){sw=0;return;}const [lx,lz]=L(player.x,player.z),inW=E.inWater(lx,lz);tt+=.016;sw+=((inW?1:0)-sw)*.12;if(sw<.02)return;
        const a=ANIME.list.find(q=>q.id==='kip');if(!a)return;const R=a.C.root;/* Paul, 15 Dec 2026: 'ให้เป็นลอยตัวหัวโผล่พ้นน้ำ': upright, sunk to the neck, bobbing */const wl=E.levelAt?E.levelAt(lx,lz):null;R.rotation.order='YXZ';R.rotation.x=-.1*sw;const ty=(wl==null?R.position.y-.4:S*wl-(CAMPPARK.SWIMY||.55))+Math.sin(tt*2.4)*.035;R.position.y+=(ty-R.position.y)*sw;}catch(e){}};})();}
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);/* no tour van here: Kip drove */
      TT.push({x:vx,z:vz,r:1.8,label:'Ride home with Marlo · back to Rottnest',act:()=>campHome()});
      {const [fx,fz]=P(0,0);TT.push({x:fx,z:fz,r:1.6,label:'Campfire',act:()=>{const st=CK.fireState=((CK.fireState==null?1:CK.fireState)+1)%3;CK.setFire(st);toast(['\u{1F525} Fire out','\u{1F525} The fire is burning','\u{1F525} Glowing embers'][st],2);}});}
      {const [tx,tz]=P(4.4,-3.2);TT.push({x:tx,z:tz,r:1.6,label:'Tent',act:()=>{CK.pitch();toast('⛺ Tent',1.5);}});}
      const qq=E.big;if(qq){const [px,pz]=W(qq.land?qq.land.x:qq.x,qq.land?qq.land.z:qq.z);TT.push({x:px,z:pz,r:5,label:'Serpentine Falls',act:()=>toast('\u{1F4A6} Serpentine Falls: the water slides down polished granite into the pool.',3)});}};
    window.__CAMPPARK=CAMPPARK;};
  function campHome(){transit=true;fadeTarget=.95;setTimeout(()=>{const sp=(CAMPPARK.homeSpot&&CAMPPARK.homeSpot())||freeNear(...SAFE_SPOTS.island[0]);player.x=sp[0];player.z=sp[1];S.time+=30;updateCamera(0,true);fadeTarget=0;transit=false;toast('Back on Rottnest',2);save();},700);}
  CAMPPARK.enter=function(){if(transit||VISIT)return;transit=true;fadeTarget=.95;toast('Driving to Serpentine Falls…',1.8);
    setTimeout(()=>{tripEnsure(k);player.bike=false;player.carry=null;player.lying=false;player.x=K.arrive[0];player.z=K.arrive[1];updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;S.seenZ=S.seenZ||{};S.seenZ[k]=1;toast('Serpentine Falls · camp',2.6);},800);};
  /* the lab: once a game is running, take Kip to the camp (once per page load) */
  (function go(){if(!CAMPPARK.lab)return;/* the Look Lab link ?camppark drops Kip at the camp; players ride with Marlo */try{if(running&&!overlay&&!dlgOpen()&&!transit&&typeof player!=='undefined'&&!CAMPPARK.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){CAMPPARK.went=1;CAMPPARK.enter();return;}}catch(e){}setTimeout(go,800);})();
})();
