// ---------- Edge gates + small edge maps (Look Lab ?edges; Paul, 13 Dec 2026: 'ระบบประตูขอบ ... ทำข้อ 1-3') ----------
// Plan: claude/quokka-cafe-map-expansion-plan.md. Every main map may link to a small map on each side. Kip walks onto the edge gate
// (a signpost and a glowing arrow on the ground at that side of the map: no tap needed), the screen fades and he steps out at the
// matching gate on the far side of the next map. Gates are registered in the world registry as kind 'edge' with their side.
//   EDGES.link(a, sideA, b, sideB, {pa, pb})   sides 'n' (-z, up the screen), 's' (+z), 'e' (+x), 'w' (-x); pa/pb = fixed gate spots
//                                              [x,z] in world units (else the gate is found by scanning the map's walkable ground).
//   EDGEMAP.make(def)                          builds a small engine map module (IslandMap doc ground + trees + life, Water Sea
//                                              Engine where it has water, Building Kit, Props, Vehicle Engine, mist walls) from a short def.
// Edge maps sit in their own strip of x from 3090 on (srps 5390: 2990 overlapped the train carriage r2car and the Quokka Shed qshed; bsalt 3150, bdig 3310, fharb 3470, fsouth 6030, airport airm 6260 + airarr 6400 (part 188-airport); next free 6480).
// Look Lab: EDGES_LIVE=false; ?edges turns every edge map and gate on (GM accounts see them too); ?edge=<id> also drops Kip there.
var EDGES_LIVE=false;
/* Live for players (Paul, 13 Dec 2026: 'ขึ้นเกมจริงแค่ Serpentine (srps, sjar, sdam, sscarp) ... Brick Town (bsalt, bdig, bflow, Outpost)'):
   only these edge maps exist outside the Look Lab; each opens through a quest from an NPC of its parent town: EDGES.lockFn(gate) returns a 🔒 message to keep a gate shut. ?noedges = none. */
/* approved list: 'srps','sjar','sdam','sscarp','bsalt','bdig','bflow' (+ Brick Outpost, OUTPOST_LIVE); they go in here once their opening quests exist (Serpentine and Brick Town chats) */
const EDGES_LIVE_IDS=/[?&#]noedges\b/.test(location.search+location.hash)?[]:['srps','sjar','sdam','sscarp','bsalt','bdig','bflow','tgorge','tlow','timber','cer2','rcoast','lan2','pin2','fharb','fleigh','fmole','fsouth'];/* Timber Town maps live (Paul, 13 Dec 2026: 'เอา map timbertown เข้าเกมส์ได้'); opened by the 'tmade' line, part 188-timbertown */
const EDGES_LAB=/[?&#](edges|edge=\w+|cbd2|airport|cer2|roadtrip)\b/.test(location.search+location.hash);
const EDGES={live:EDGES_LIVE,lab:EDGES_LAB,liveIds:EDGES_LIVE_IDS,ok:id=>EDGES_LIVE||EDGES_LAB||EDGES_LIVE_IDS.includes(id),off:{},on:(EDGES_LIVE||EDGES_LAB||EDGES_LIVE_IDS.length>0)&&typeof TRIPS!=='undefined'&&typeof TRIP_ON!=='undefined'&&TRIP_ON,
  drop:(location.search+location.hash).match(/[?&#]edge=(\w+)/),gates:[],maps:{}};
window.__EDGES=EDGES;
const EDGEMAP={};window.__EDGEMAP=EDGEMAP;
if(EDGES.on)(()=>{try{
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const GO=()=>{try{return renderer.outputEncoding!==THREE.sRGBEncoding;}catch(e){return true;}};
  const gql=()=>String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();
  const L=c=>new THREE.MeshLambertMaterial({color:c});
  /* ================= the small-map builder ================= */
  /* a map that is not live (and no Look Lab): a do-nothing stand-in, so the blocks after it run unchanged */
  const STUB=new Proxy(function(){},{get:(t,p)=>p==='CX'?0:p===Symbol.toPrimitive?(()=>0):STUB,apply:()=>STUB,set:()=>true});
  // Load peaceful visitors on these five trails only.
  const visitorMaps=new Set(['tgorge','tlow','sjar','sscarp','sdam']);
  let visitorsLoading=false,visitorRetry=0;
  function visitors(C,dt){
    if(C.brewEncounter||!visitorMaps.has(C.k))return;
    if(window.TimberVisitors){window.TimberVisitors(C,dt,player);return}
    if(visitorsLoading||performance.now()<visitorRetry)return;
    visitorsLoading=true;
    const load=(name,next)=>{
      const script=document.createElement('script');
      script.src='lib/models/timber-visitors/'+name+'.js?v='+(name==='wildlife'?3:2);
      script.onload=()=>{script.remove();next()};
      script.onerror=()=>{script.remove();visitorsLoading=false;visitorRetry=performance.now()+15000};
      document.head.appendChild(script)
    };
    const start=()=>load('wildlife',()=>{visitorsLoading=false});
    if(window.TimberVisitorModels)start();else load('models',start)
  }
  EDGEMAP.make=function(d){if(!EDGES.ok(d.id)){EDGES.off[d.id]=1;return STUB;}const k=d.id,CX=d.cx,CZ=0,H=d.half||50,WL=d.sea?(d.WL==null?-1.4:d.WL):-40;
    const T=TRIPS[k]={x1:CX-H,x2:CX+H,z1:-H,z2:H,tour:null,name:d.title,title:d.title,bg:d.bg||'#7a8a5a',note:d.note||'Follow the signposts to walk on to the next place.'};
    const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
    const ARR=[CX+(d.arrive||[0,0])[0],CZ+(d.arrive||[0,0])[1]];
    const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:ARR,van:ARR,targets:null,tick:null,zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CX,CZ,1]]}};
    T.K=K;T.built=false;ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:d.eb||'',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
    const C={k,CX,CZ,H,WL,K,T,d,solids:[],decks:[],I:null,SEA:null,R:null,BK:null,P:null,V:null};EDGES.maps[k]=C;
    C.solid=(x1,z1,x2,z2)=>C.solids.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)]);
    C.deck=(x1,z1,x2,z2,y)=>C.decks.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2),y==null?.12:y]);
    const deckAt=(lx,lz)=>{for(const q of C.decks)if(lx>q[0]&&lx<q[2]&&lz>q[1]&&lz<q[3])return q[4];return null;};
    C.gH=(lx,lz)=>{const dk=deckAt(lx,lz);if(dk!=null)return dk;try{return C.I?C.I.heightAt(lx,lz):0;}catch(e){return 0;}};
    const hm=d.hm||(h=>h>=2?Math.min(3,(h-2)*.7):h>0?WL+.14+h/2*(-WL-.14):WL+h*.8);
    K.walk=(x,z)=>{const lx=x-CX,lz=z-CZ,m=H-3.5;if(lx<-m||lx>m||lz<-m||lz>m)return false;for(const s of C.solids)if(lx>s[0]&&lx<s[2]&&lz>s[1]&&lz<s[3])return false;
      if(d.walk&&d.walk(lx,lz)===false)return false;if(deckAt(lx,lz)!=null)return true;return !d.sea||C.gH(lx,lz)>WL+.1;};
    K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(d.flat&&d.flat(lx,lz))return 0;return d.sea?Math.max(WL,C.gH(lx,lz)):C.gH(lx,lz);};
    /* helpers for the def's own build */
    C.bx=(par,w,h,dd,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),typeof c==='string'?L(c):c);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;par.add(m);return m;};
    C.cy=(par,r,h,c,x,y,z,r2)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r2==null?r:r2,h,12),typeof c==='string'?L(c):c);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;};
    C.plane=(par,w,dd,mat,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,dd),mat);m.rotation.x=-Math.PI/2;if(ry)m.rotation.z=ry;m.position.set(x,y,z);m.receiveShadow=true;
      if(m.material){m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2;m.material.polygonOffsetUnits=-2;}par.add(m);return m;};
    C.tex=(w,h,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t;};
    C.planks=(w,dd,base,line)=>new THREE.MeshLambertMaterial({map:C.tex(128,128,(x)=>{x.fillStyle=base;x.fillRect(0,0,128,128);for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.05)';x.fillRect(0,i*16,128,16);x.fillStyle=line;x.fillRect(0,i*16+15,128,1);}},w/2,dd/2)});
    C.bld=o=>{try{const g=C.BK.build(o);if(!o.walkThrough)C.solid(o.x-o.w/2-.1,o.z-o.d/2-.1,o.x+o.w/2+.1,o.z+o.d/2+.1);return g;}catch(e){console.warn(k+' bld',e);}};
    C.prop=(kind,x,z,o)=>{try{return C.P.add(kind,x,z,o||{});}catch(e){}};
    C.veh=(kind,x,z,o)=>{try{return C.V.add(kind,x,z,o||{});}catch(e){console.warn(k+' veh',kind,e);}};
    /* a standing Anime Character Engine villager (animals in clothes): C.npc(parent, base cast key, {name, cloth:{...}, acc:{...}, hat}, lx, lz, turn) */
    C.npcs=[];C.npc=(par,base,over,x,z,ry)=>{try{if(typeof ANIME_CHARS==='undefined')return null;const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[base]));over=over||{};
        Object.keys(over).forEach(k=>{sp[k]=(over[k]&&typeof over[k]==='object'&&!Array.isArray(over[k]))?Object.assign({},sp[k]||{},over[k]):over[k];});
        const A=ANIME_CHARS.create(sp,{gammaOut:true});A.root.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh)q.castShadow=true;});A.root.scale.setScalar(1.4*.95/(sp.h||1.6));
        A.root.position.set(x,C.gH(x,z),z);A.root.rotation.y=ry||0;par.add(A.root);C.npcs.push(A);
        if(!C.npcT){let lt=performance.now();C.npcT=setInterval(()=>{const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;try{if(zoneOf(camTarget.x)!==k)return;}catch(e){}C.npcs.forEach(a=>{try{a.update(dt,0);}catch(e){}});},50);}
        return A;}catch(e){console.warn(k+' npc',e);return null;}};
    TRIP_BUILD[k]=function(G,K){const q=gql(),lo=q.startsWith('l'),me=q.startsWith('m');const GN=60,N=121;/* IslandMap docs are always 121 x 121 cells (cs 1): the ground runs 10 past the playable edge, under the mist */
      /* IslandMap reads any land cell under 2 as water and digs it ~6 deep: a map without sea keeps its gentle noise dips at 2.06 (Paul, 13 Dec 2026: the Old Diggings hut stood on the edge of such a trench). d.lowOk = drops on purpose (Scarp). */
      const h=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=d.hAt(i-GN,j-GN);if(!d.sea&&!d.lowOk&&v>=1.2&&v<2.06)v=2.06;h.push(+v.toFixed(3));}
      const doc={v:1,ver:1,town:k,name:d.title,sea:0,calm:!d.surf,keepPools:true/* lakes and coves inside a map stay water */,h,paths:(d.paths||[]).map(p=>({pts:p.pts,w:p.w||1.6,k:'path',kind:p.kind})),roads:[],props:[],bld:[],culs:[],biz:[],veh:[],rail:[],
        trees:d.trees||[],fol:d.fol||{tuft:.4,flower:.2,bush:.3,tree:0},life:d.life||{gull:2,butterfly:3}};
      const grp=new THREE.Group();grp.name=k+'map';grp.position.set(CX,0,CZ);G.add(grp);grp.updateMatrixWorld(true);
      if(d.indoor){C.I={heightAt:()=>0,update(){}};}else try{C.I=IslandMap.create({doc,parent:grp,cs:1,bscale:.75,merge:true,weld:false,lifeNear:lo?28:40,gammaOut:GO(),heightMap:hm,terrain:Object.assign({detail:true},d.palette?{palette:d.palette}:{},d.terrain||{}),
        fol:{mix:null,radius:lo?16:24,keepOut:(x,z)=>(d.keepOut&&d.keepOut(x,z))||deckAt(x,z)!=null},lifeScale:lo?.2:me?.35:.55,waterLevel:d.sea?WL:-40,searocks:false});}catch(e){console.error(k+' islandmap',e);}
      /* no floating kelp rafts on these small maps (Paul, 13 Dec 2026: 'brown flat piece' on the Dam Lookout reservoir and the city river/cove);
         no jellyfish in rivers, coves and reservoirs: only open-sea maps (d.surf) keep them. d.kelp:true brings the rafts back. */
      try{const wl=C.I&&C.I.E&&C.I.E.wl;if(wl){if(!d.kelp)wl.setLayer('kelp',false);if(!d.surf)wl.setLayer('jellyfish',false);}}catch(e){}
      grp.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh)o.receiveShadow=true;});
      try{const F=C.I.E&&C.I.E.fol;if(F&&F.setLayer)['reeds','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});const Tr=C.I.E&&C.I.E.terr;if(Tr&&Tr.setLayer)try{Tr.setLayer('pebbles',false);}catch(e){}}catch(e){}
      if(d.sea)try{if(typeof WaterSea!=='undefined'&&C.I){C.SEA=WaterSea.create({renderer,scene,camera,heightAt:(x,z)=>C.I.heightAt(x-CX,z-CZ),bounds:{x0:CX-GN,z0:CZ-GN,w:GN*2,h:GN*2},heightRes:[384,384],ground:null,level:WL,run:d.run==null?.2:d.run,wetScale:.3,size:GN*2,meshSize:GN*6});
        C.SEA.mesh.name='sea_'+k;C.SEA.mesh.visible=false;}}catch(e){console.warn(k+' sea',e);}
      const R=C.R=new THREE.Group();R.name=k+'Built';R.position.set(CX,0,CZ);G.add(R);
      for(const hunt of [shoreHunts[k],shorePacks[k]])if(hunt){
        const ring=new THREE.BufferGeometry(),points=[];
        for(let j=0;j<96;j++){
          const a=j*Math.PI/48,x=hunt.x-CX+hunt.r*Math.cos(a),z=hunt.z-CZ+hunt.r*Math.sin(a);
          points.push(new THREE.Vector3(x,C.gH(x,z)+.09,z))
        }
        ring.setFromPoints(points);
        const border=new THREE.LineLoop(ring,new THREE.LineBasicMaterial({color:hunt.pack?0x32dfff:0xffad48}));
        border.name=hunt.name+' โ€ข Lv '+hunt.lv;R.add(border)
      }
      try{C.BK=BuildingKit.create({scene:R,heightAt:(x,z)=>C.gH(x,z),gammaOut:GO()});}catch(e){}
      try{const PG=new THREE.Group();R.add(PG);C.P=PropsEngine.create({scene:PG,heightAt:(x,z)=>C.gH(x,z),gammaOut:GO()});}catch(e){}
      try{const VG=new THREE.Group();R.add(VG);C.V=VehicleEngine.create({scene:VG,heightAt:(x,z)=>C.gH(x,z),waterLevel:WL,gammaOut:true,seed:k.length*7});try{C.V.setBlockers&&C.V.setBlockers(()=>{if(zoneOf(player.x)!==k)return null;const big=player.bike||(window.__ROADTRIP&&__ROADTRIP.car&&__ROADTRIP.car.on);return[[player.x-C.CX,player.z-C.CZ,big?1.4:.5]];});}catch(e){}}catch(e){}
      try{d.build&&d.build(R,C);}catch(e){console.error(k+' build',e);}
      mist(G,C);
      R.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});
      K.tick=(dt)=>{const t=performance.now()/1000,nt=typeof NIGHT!=='undefined'?NIGHT:0;
        try{C.I&&C.I.update(t,camTarget.x-CX,camTarget.z-CZ,{push:[player.x-CX,player.z-CZ],reveal:[player.x-CX,player.z-CZ,2.6],night:nt});}catch(e){}
        try{if(C.V&&C.V.update){C.V.night=nt;C.V.update(t,dt||.016);}}catch(e){}try{C.P&&(C.P.night=nt,C.P.update&&C.P.update(t));}catch(e){}
        try{visitors(C,dt||.016)}catch(err){if(!C.visitorError)console.warn('Trail visitors',err);C.visitorError=true}
        try{d.tick&&d.tick(dt||.016,t,C,nt);}catch(e){}};
      K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide|^Ferry/.test(TT[i].label||''))TT.splice(i,1);try{d.targets&&d.targets(TT,C);}catch(e){}};
      console.log('EDGEMAP built '+k);};
    return C;};
  /* mist walls round a small map (like the camp's): opaque, facing in */
  /* Paul, 16 Dec 2026: 'ลบขาวๆ ออก ให้ใช้กำแพงใสที่มองไม่เห็น กั้นไม่ให้เดินออกนอก map แทน': no mist walls on edge maps; Kip is stopped by an invisible wall (K.walk keeps him 3.5 inside the edge). ?edgemist = the old white walls. */
  function mist(G,C){if(!/[?&]edgemist\b/.test(location.search))return;const H=C.H,H0=-20,H1=120,half=H-1;
    const mk=(hw)=>{const g=new THREE.PlaneGeometry(hw*2,H1-H0,1,8);const c=[],P=g.attributes.position;for(let i=0;i<P.count;i++){const t=(P.getY(i)+(H1-H0)/2)/(H1-H0);const v=new THREE.Color(0xc9ced2).lerp(new THREE.Color(0xf1f3f4),Math.min(1,t*1.6));c.push(v.r,v.g,v.b);}
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.FrontSide}));};
    const M=new THREE.Group();M.name='mist_'+C.k;M.__pxSkip=1;G.add(M);
    [[0,-1],[0,1],[1,0],[-1,0]].forEach(([dx,dz])=>{const m=mk(half);m.position.set(C.CX+dx*half,(H0+H1)/2,C.CZ+dz*half);m.rotation.y=dx?(dx>0?-Math.PI/2:Math.PI/2):(dz>0?Math.PI:0);m.__pxSkip=1;M.add(m);});}
  /* every edge map's sea: one pre-pass hook (like the farm), old water layers hidden while the camera is in a sea map */
  const OLDW=()=>[typeof water!=='undefined'?water:null,typeof sparkWater!=='undefined'?sparkWater:null,typeof shore!=='undefined'?shore:null,typeof foam!=='undefined'?foam:null,typeof waves!=='undefined'?waves:null,typeof SEA3!=='undefined'?SEA3.sea:null].filter(Boolean);
  const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();let seaOn=null;
  function pre(){let C=null;try{C=EDGES.maps[zoneOf(camTarget.x)]||null;}catch(e){}const on=C&&C.SEA?C:null;
    if(on!==seaOn){Object.values(EDGES.maps).forEach(m=>{if(m.SEA)m.SEA.mesh.visible=m===on;});OLDW().forEach(o=>{if(on){if(o.__egv===undefined)o.__egv=o.visible;o.visible=false;}else if(o.__egv!==undefined){o.visible=o.__egv;o.__egv=undefined;}});seaOn=on;}
    if(!on)return;OLDW().forEach(o=>{o.visible=false;});try{scene.fog.near=50;scene.fog.far=190;camera.far=Math.max(camera.far,240);camera.updateProjectionMatrix();}catch(e){}
    try{sd.copy(sun.position).sub(sun.target.position);sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);on.SEA.setSun(sd,sc,sk);}catch(e){}
    on.SEA.mesh.position.set(Math.round(camTarget.x),0,Math.round(camTarget.z));on.SEA.pre(performance.now()/1000);}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){}};})();

  /* ================= edge gates ================= */
  const SIDE={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},OPP={n:'s',s:'n',e:'w',w:'e'};
  const nameOf=k=>{try{return (window.__WORLD&&__WORLD.get(k)&&__WORLD.get(k).name.en)||TOWN_NAME[k]||k;}catch(e){return k;}};
  /* find a gate spot on side sd of module k: walkable ground nearest the middle of that side, with walkable ground just inside it */
  function findSpot(k,sd){const T=TRIPS[k];if(!T||!T.K)return null;const K=T.K,[dx,dz]=SIDE[sd],cx=(T.x1+T.x2)/2,cz=(T.z1+T.z2)/2,hx=(T.x2-T.x1)/2,hz=(T.z2-T.z1)/2;
    const ext=dx?hx:hz,along=dx?hz:hx;
    for(let inn=1;inn<ext*.6;inn+=.5)for(let a=0;a<along*.7;a+=.5)for(const sg of a?[1,-1]:[1]){const off=a*sg;
      const x=cx+dx*(ext-inn)+(dx?0:off),z=cz+dz*(ext-inn)+(dz?0:off);
      if(K.walk(x,z)&&K.walk(x-dx*1.5,z-dz*1.5)&&K.walk(x-dx*3,z-dz*3))return[x,z];}
    return null;}
  EDGES.link=function(a,sa,b,sb,o){o=o||{};if(EDGES.off[a]||EDGES.off[b])return null;const ga={id:a+'>'+b,k:a,side:sa,to:b,toSide:sb,pos:o.pa||null,label:o.la||nameOf(b)},gb={id:b+'>'+a,k:b,side:sb,to:a,toSide:sa,pos:o.pb||null,label:o.lb||nameOf(a)};
    ga.peer=gb;gb.peer=ga;EDGES.gates.push(ga,gb);
    try{if(window.__WORLD){__WORLD.addGate(a,{id:'edge-'+sa,kind:'edge',side:sa,label:'Walk to '+ga.label,to:b});__WORLD.addGate(b,{id:'edge-'+sb,kind:'edge',side:sb,label:'Walk to '+gb.label,to:a});}}catch(e){}
    return ga;};
  function place(g){if(g.at)return g.at;if(!TRIPS[g.k]){/* an old main map (Fremantle, Perth...): a fixed spot, snapped to free ground */if(!g.pos)return null;try{const f=freeNear(g.pos[0],g.pos[1]);g.at=[f[0],f[1]];}catch(e){g.at=g.pos.slice();}marker(g);return g.at;}
    try{tripEnsure(g.k);}catch(e){}if(!TRIPS[g.k].built)return null;g.at=g.pos||findSpot(g.k,g.side);if(g.at)marker(g);return g.at;}
  /* the gate's look: a signpost with the next place's name and an arrow glowing on the ground, pointing out of the map */
  function marker(g){const T=TRIPS[g.k]||{G:scene,K:{h:(x,z)=>{try{return groundY(x,z);}catch(e){return 0;}}}};if(g.mk)return;const [dx,dz]=SIDE[g.side],[x,z]=g.at,y=T.K.h(x,z)||0;const M=new THREE.Group();M.name='edgeGate';M.position.set(x,y,z);M.__pxSkip=1;M.__islKeep=1;
    const sh=new THREE.Shape();sh.moveTo(0,1.1);sh.lineTo(.8,.1);sh.lineTo(.3,.1);sh.lineTo(.3,-.9);sh.lineTo(-.3,-.9);sh.lineTo(-.3,.1);sh.lineTo(-.8,.1);sh.lineTo(0,1.1);
    const ar=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.75,depthWrite:false,fog:false}));ar.rotation.x=-Math.PI/2;ar.rotation.z=Math.atan2(dx,-dz)*-1;ar.position.y=.06;ar.renderOrder=3;M.add(ar);g.arrow=ar;
    const c=document.createElement('canvas');c.width=512;c.height=128;const x2=c.getContext('2d');x2.fillStyle='#6e4a2a';x2.fillRect(0,0,512,128);x2.fillStyle='#8a5e36';x2.fillRect(6,6,500,116);x2.fillStyle='#fff3d6';x2.font='bold 44px sans-serif';x2.textAlign='center';x2.textBaseline='middle';
    const arrows={n:'↑ ',s:'↓ ',e:'→ ',w:'← '};let txt=g.label.toUpperCase();if(txt.length>18)txt=txt.slice(0,18);x2.fillText(arrows[g.side]+txt,256,66);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(0,2,0);try{if(typeof MIR!=='undefined'&&MIR&&g.k==='island')sg.scale.x=-1;}catch(e){}M.add(sg);
    const post=new THREE.Mesh(new THREE.BoxGeometry(.12,2.2,.12),L('#5e4430'));post.position.set(-1.05,1.1,-.02);post.castShadow=true;M.add(post);const p2=post.clone();p2.position.x=1.05;M.add(p2);
    const side=Math.abs(dx)>0?(dx>0?1:-1):0;M.position.x+=side*0;T.G.add(M);g.mk=M;}
  /* walking onto a gate takes Kip through (armed only after he has stepped away from the gate he arrived at) */
  // Warm only a nearby destination. A cold build is synchronous, so paint
  // the scene during the existing crossing fade, before tripEnsure blocks.
  const gateArt=new Map();
  function warmGate(k){
    if(!TRIPS[k]||TRIPS[k].built||!window.__SCENES?.on)return;
    const url=__SCENES.pick(k)||(/^(fern|tlow|tgorge|timber|sjar|sdam|sscarp|srps)$/.test(k)?'art/scenes/serpentine.webp':'art/scenes/brick-town.webp');
    if(!gateArt.has(url)){
      const img=new Image();img.decoding='async';img.fetchPriority='low';
      img.src=url;gateArt.set(url,img);
      if(gateArt.size>3)gateArt.delete(gateArt.keys().next().value);
    }
    return url;
  }
  function go(g){if(transit)return;if(EDGES.lockFn){let m=null;try{m=EDGES.lockFn(g);}catch(e){}if(m){toast(m,3);g.armed=false;return;}}const p=g.peer;
    const art=warmGate(p.k);
    if(art){
      transit=true;fadeTarget=.95;
      setTimeout(()=>{
        if(TRIPS[p.k].built){cross(g,p,430);return;}
        __SCENES.show(p.k,12000,false,art,g.label);
        requestAnimationFrame(()=>requestAnimationFrame(()=>cross(g,p,350,true)));
      },320);
    }else cross(g,p,750);
  }
  function cross(g,p,delay,covered){
    try{tripEnsure(p.k);}catch(e){}
    if(!place(p)){transit=false;fadeTarget=0;if(covered)__SCENES.hide();toast('That way is not open yet.',2);return;}
    transit=true;fadeTarget=.95;toast('→ '+g.label,1.6);
    setTimeout(()=>{const [dx,dz]=SIDE[p.side];let sx=p.at[0]-dx*3.2,sz=p.at[1]-dz*3.2;if(!TRIPS[p.k])try{const f=freeNear(sx,sz);sx=f[0];sz=f[1];}catch(e){}player.carry=null;player.lying=false;player.x=sx;player.z=sz;player.bike=!!(player.bike&&!/^(farm|qshed|r2|fmkt|airarr)/.test(zoneOf(sx)));/* Paul, 16 Dec 2026: keep riding (V) from map to map */
      try{player.mesh.position.set(sx,groundY(sx,sz),sz);}catch(e){}p.armed=false;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;S.seenZ=S.seenZ||{};S.seenZ[p.k]=1;try{save();}catch(e){}
      if(covered)requestAnimationFrame(()=>requestAnimationFrame(()=>__SCENES.hide()));
    },delay);}
  EDGES.go=go;
  /* Live but locked (Paul, 13 Dec 2026: 'ขึ้นเกมจริงแต่ยัง lock ได้ไม๊ ถ้าไม่ทำเควสจะเดินไปไม่ได้'): a live edge map stays shut from its parent town
     until its opening quest calls EDGES.open(id) (saved in S.edgeOpen). The Look Lab (?edges) walks through everything.
     Quest chats: set EDGES.lockMsg[id] for a hint and call EDGES.open(id) when the quest opens the way. */
  EDGES.lockMsg={};EDGES.gm=()=>{try{return typeof isGM==='function'&&isGM();}catch(e){return false;}};/* GM accounts walk everywhere (Paul, 13 Dec 2026: 'ตั้งให้ GM เดินไปได้ทุกที่') */
  /* EDGES.gated[id]=1: a map that waits for its opening quest even before it is in EDGES_LIVE_IDS (Fremantle group, Look Lab).
     ?edgelock keeps quest locks on inside the Look Lab, so the opening quests can be played there (GM accounts still walk everywhere). */
  EDGES.gated={};EDGES.labLock=/[?&#]edgelock\b/.test(location.search+location.hash);
  /* maps with no opening quest (Paul, 16 Dec 2026: 'ปลดให้ brick town เดินไป lake salt ทางขวาของ map ได้เลยโดยไม่ต้องทำเควส') */
  EDGES.free={bsalt:1};
  /* Paul, 19 Dec 2026: 'ให้ทุก map ในเกม unlock ... เอา quest unlock map ออก': every map that exists is open, no opening quest needed. ?edgelock keeps the old quest locks for QA. */
  EDGES.opened=id=>!!EDGES.free[id]||!EDGES.labLock0||(EDGES_LAB&&!EDGES.labLock)||EDGES.gm()||!!(S.edgeOpen&&S.edgeOpen[id]);EDGES.labLock0=/[?&#]edgelock\b/.test(location.search+location.hash);
  /* Paul, 19 Dec 2026: 'ลบ function เปิด map ออก': quests no longer open maps; every map is open. The function only does something with ?edgelock (QA of the old locks). */
  EDGES.open=id=>{if(!EDGES.labLock0)return;S.edgeOpen=S.edgeOpen||{};S.edgeOpen[id]=1;try{save();}catch(e){}};
  const PAR_HINT={srp:'a ranger at the camp',brk:'the folk of Brick Town',freo:'the shopkeepers of Fremantle'};
  /* a gate is shut when it leads into a quest-locked map that is not open yet; the way back to the parent town is never shut */
  if(!EDGES.lockFn)EDGES.lockFn=g=>{if(!(EDGES.liveIds.includes(g.to)||EDGES.gated[g.to])||(EDGES.liveIds.includes(g.k)&&!EDGES.gated[g.to])||EDGES.opened(g.to))return null;
    return EDGES.lockMsg[g.to]||('🔒 '+g.label+' is closed for now. Ask '+(PAR_HINT[g.k]||'around town')+' (coming soon).');};
  setInterval(()=>{try{if(!running||overlay||transit||VISIT)return;const z=zoneOf(player.x);const t=performance.now()/1000;
      EDGES.gates.forEach(g=>{if(g.k!==z)return;if(!place(g))return;if(g.arrow)g.arrow.material.opacity=.45+Math.sin(t*3)*.3;
        const d=Math.hypot(player.x-g.at[0],player.z-g.at[1]);if(g.armed===false){if(d>2.6)g.armed=true;return;}if(d<1.25)go(g);else if(d<8&&!g.warmed&&!navigator.connection?.saveData){g.warmed=true;warmGate(g.peer.k);}});}catch(e){}},120);
  /* Take me there / map signs see the gates */
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{const z=zoneOf(player.x);EDGES.gates.forEach(g=>{if(g.k===z&&g.at)TT.push({x:g.at[0],z:g.at[1],r:.1,label:(EDGES.lockFn&&EDGES.lockFn(g)?'🔒 ':'🚶 ')+'Walk to '+g.label,act:()=>go(g),edge:1});});}catch(e){}return TT;};
  EDGES.place=place;
  /* doors (sub-maps): a tap point in map a at pos opens map b at its arrival spot; inside, a tap point at b's door spot leads back out */
  EDGES.doors=[];
  EDGES.door=function(a,pos,b,o){o=o||{};if(EDGES.off[a]||EDGES.off[b])return null;const D={a,pos,b,in:o.in||('🚪 Enter '+nameOf(b)),out:o.out||('🚪 Back out to '+nameOf(a)),bPos:o.bPos||null};EDGES.doors.push(D);
    try{if(window.__WORLD){__WORLD.addGate(a,{id:'door-'+b,kind:'door',label:D.in,to:b});__WORLD.addGate(b,{id:'door-'+a,kind:'door',label:D.out,to:a});}}catch(e){}return D;};
  function hop(x,z,msg,k){transit=true;fadeTarget=.95;setTimeout(()=>{try{if(k)tripEnsure(k);}catch(e){}let X=x,Z=z;if(!k||!TRIPS[k])try{const f=freeNear(x,z);X=f[0];Z=f[1];}catch(e){}
      player.carry=null;player.lying=false;player.x=X;player.z=Z;player.bike=!!(player.bike&&!/^(farm|qshed|r2|fmkt|airarr)/.test(zoneOf(X)));try{player.mesh.position.set(X,groundY(X,Z),Z);}catch(e){}updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;if(msg)toast(msg,2);S.seenZ=S.seenZ||{};S.seenZ[zoneOf(X)]=1;try{save();}catch(e){}},700);}
  EDGES.hop=hop;
  {const _b2=buildTargets;buildTargets=function(){const TT=_b2.apply(this,arguments);try{const z=zoneOf(player.x);EDGES.doors.forEach(D=>{
      if(D.a===z&&Math.hypot(player.x-D.pos[0],player.z-D.pos[1])<8)TT.push({x:D.pos[0],z:D.pos[1],r:1.8,label:(()=>{let m=null;try{m=EDGES.lockFn&&EDGES.lockFn({k:D.a,to:D.b,label:nameOf(D.b)});}catch(e){}return m?D.in.replace(/^\S+/,'🔒'):D.in;})(),act:()=>{let m=null;try{m=EDGES.lockFn&&EDGES.lockFn({k:D.a,to:D.b,label:nameOf(D.b)});}catch(e){}if(m){toast(m,3);return;}try{tripEnsure(D.b);}catch(e){}const T=TRIPS[D.b];const a=D.bPos||(T&&T.K&&T.K.arrive);if(a)hop(a[0],a[1],nameOf(D.b),D.b);}});
      if(D.b===z){const T=TRIPS[D.b];const o=D.bPos||(T&&T.K&&T.K.door)||(T&&T.K&&T.K.arrive);if(o)TT.push({x:o[0],z:o[1]+1.2,r:1.8,label:D.out,act:()=>hop(D.pos[0],D.pos[1]+1.5,nameOf(D.a),null)});}});}catch(e){}return TT;};}
  (function drop(){if(!EDGES.drop)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&!EDGES.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){const k=EDGES.drop[1];if(TRIPS[k]){EDGES.went=1;try{tripEnsure(k);}catch(e){}
        transit=true;fadeTarget=.95;setTimeout(()=>{const a=TRIPS[k].K.arrive;player.x=a[0];player.z=a[1];try{player.mesh.position.set(a[0],groundY(a[0],a[1]),a[1]);}catch(e){}updateCamera(0,true);fadeTarget=0;transit=false;toast(TRIPS[k].title,2.2);},700);return;}}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('edges',e);}})();
