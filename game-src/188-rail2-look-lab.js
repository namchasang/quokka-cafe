// ---------- Train system 2 (Look Lab ?rail2, Paul 12 Dec 2026: 'ทำระบบรถไฟ และสถานี แบบ modular ที่เชื่อมกับ map ต่างๆ ได้เลย') ----------
// Stations are their own small maps (modules), separate from the town maps, each in its own strip of x like the trip maps:
//   r2fre Fremantle Station (x 2095..2155), r2cbd Perth Station (2200..2250), r2vp Victoria Park Station (2300..2350),
//   r2air Airport Central (2400..2450), r2brk Brick Town Station (2500..2550).
// The loop line (Paul: 'วิ่งเป็นวงกลม') runs Fremantle -> Perth -> Victoria Park -> Airport Central -> Fremantle without end: three 3-car
// trains on one shared clock (real seconds), so a train is always somewhere on the loop and each station sees it arrive, wait with its doors
// open, and leave. Brick Town is not on the loop: a 2-car red shuttle branches off at Fremantle Station (Platform 2) <-> Brick Town Station
// (Paul via the map chat, 12 Dec 2026: the Brick Town line starts at Fremantle, not the airport).
// Only the station Kip is in draws its trains; the rest is just the clock, so it costs nothing.
// Access gate = the link between maps: the gate in a station hall takes Kip out into its town map (or says the town opens soon), and the
// station entrance in the town map takes him into the station hall. Town maps never build stations or platforms; they only give
// an arrival spot (STATIONS[k].out) and get an 'Enter … Station' tap point at their old station door (HUBS.train stops).
// Board: tap 'Board' at an open door, pick a stop (one fare, any stop on that line), the screen fades and Kip steps off at that
// station's platform beside the train (no ride scene, Paul 12 Dec 2026). The old city trains (MTR) are off while this runs.
// Look: built with the engines and the Station Kit Engine (see LOOKS below).
var RAIL2_LIVE=true;/* live: Paul, 12 Dec 2026 'ขึ้นเกมได้: rail2'; ?norail2 = the old city trains */
const RAIL2={on:(RAIL2_LIVE&&!/[?&#]norail2\b/.test(location.search+location.hash))||/[?&#]rail2\b/.test(location.search+location.hash),lab:/[?&#]rail2\b/.test(location.search+location.hash),ov:{},
  LOOP:{ids:['fre','cbd','vp','air'],LEG:28,DW:16,N:3,mins:8,name:'Loop line',cars:3},
  BR:{ids:['fre','brk'],LEG:36,DW:20,N:1,mins:20,name:'Brick Town shuttle',cars:2},TIN:7,TOUT:7,RUN:44};
RAIL2.STATIONS={
  fre:{x:2125,title:'Fremantle Station',sign:'FREMANTLE',town:'freo',townName:'Fremantle',tracks:[{line:'LOOP',z:-4,pz:-1.9},{line:'BR',z:-12,pz:-9.2,p2:1}],floor:'#e9dcc0',wall:'#d9c6a0'},
  cbd:{x:2225,title:'Perth Station',sign:'PERTH',town:'cbd',townName:'Perth CBD',lock:'Perth CBD opens soon',tracks:[{line:'LOOP',z:-4,pz:-1.9}],floor:'#e4e2dc',wall:'#c9c6be'},
  vp:{x:2325,title:'Victoria Park Station',sign:'VICTORIA PARK',town:'vp',townName:'Victoria Park',lock:'Victoria Park opens soon',tracks:[{line:'LOOP',z:-4,pz:-1.9}],floor:'#e6ddd0',wall:'#cdbba4'},
  air:{x:2430,title:'Airport Central',sign:'AIRPORT CENTRAL',town:'air',townName:'Perth Airport',lock:'Perth Airport opens soon',tracks:[{line:'LOOP',z:-4,pz:-1.9}],floor:'#e2e6ea',wall:'#bcc6cf'},
  brk:{x:2525,title:'Brick Town Station',sign:'BRICK TOWN',town:'brk',townName:'Brick Town',tracks:[{line:'BR',z:-4,pz:-1.9,end:1}],floor:'#ecd2b4',wall:'#c8784c'}};
if(RAIL2.on&&typeof TRIPS!=='undefined'&&TRIP_ON&&typeof HUBS!=='undefined')(()=>{try{
  const ST=RAIL2.STATIONS,zid=k=>'r2'+k;
  if(typeof MTR!=='undefined')MTR.on=false;/* the old per-station city trains step aside */
  const now=()=>performance.now()/1000;
  /* ===== the shared clock: where every train on a line is ===== */
  function lineAt(L,i,t){const n=L.ids.length,SEG=L.LEG+L.DW,C=n*SEG;let vis=null,eta=1e9;
    for(let j=0;j<L.N;j++){const p=((t+j*C/L.N)%C+C)%C,kk=Math.floor(p/SEG),q=p-kk*SEG;
      if(kk===i){if(q<L.DW)vis={ph:'dwell',q};else if(q-L.DW<RAIL2.TOUT&&!vis)vis={ph:'out',u:(q-L.DW)/RAIL2.TOUT};}
      if((kk+1)%n===i&&SEG-q<RAIL2.TIN&&!vis)vis={ph:'in',u:1-(SEG-q)/RAIL2.TIN};
      eta=Math.min(eta,((i*SEG-p)%C+C)%C);}
    return{vis,eta,DW:L.DW};}
  /* travel direction at a station: the loop always runs east; the shuttle comes in from the far end and goes back */
  const dirs=(line,k)=>line==='LOOP'?[1,1]:k==='fre'?[-1,1]:[1,-1];
  const doorsOf=(q,DW)=>Math.max(0,Math.min(1,(q-.4)/.9,(DW-.4-q)/.9));
  /* ===== register each station as its own map ===== */
  Object.keys(ST).forEach(k=>{const S0=ST[k],z=zid(k),CX=S0.x,W=S0.tracks.some(t=>t.p2)?30:25;
    const T=TRIPS[z]={x1:CX-W,x2:CX+W,z1:-30,z2:20,tour:null,name:S0.title,title:S0.title,bg:S0.wall};
    const G=new THREE.Group();G.name='trip_'+z;G.visible=false;scene.add(G);T.G=G;
    const K={id:z,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:[CX,3.6],van:[CX,3.6],targets:null,tick:null,
      zone:{rects:[[T.x1,T.z1,T.x2,T.z2,S0.wall]],labels:[[S0.title,CX,6,1]]}};T.K=K;T.built=false;S0.K=K;S0.z=z;
    ZONE_DEF[z]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:S0.title,eb:'Train station',bg:S0.wall,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[z]=[K.arrive];TOWN_NAME[z]=S0.title;
    TRIP_BUILD[z]=(G,K)=>buildStation(k,G,K);});

  /* ===== look: every station is built with the engines like the other maps (Paul, 12 Dec 2026: 'ใช้ engine ทำแบบ map อื่นได้ไม๊') =====
     Terrain Engine ground (the town's palette), Road Engine street out the front, Building Kit station building and neighbours,
     Station Kit Engine platforms, tracks, canopies that fade when Kip stands under them, wires, gates, boards, clock, lamps, footbridge,
     Vehicle Engine trains (metro set on the loop, a repainted red railcar on the Brick Town line) and parked cars, Props on the street,
     Foliage + Tree Engine trees and tufts, Life Engine townsfolk on the footpath and passengers on the platform. */
  const LOOKS={
    fre:{canopy:'heritage',roof:'#3f6f5a',face:'brick',pave:'terracotta',lamp:'heritage',bld:{style:'heritage',wall:'#efe3c4',roof:'hip',roofColor:'#b34a32',trim:'#f8f2e2',verandah:true},
      side:{style:'cafe',wall:'#e8d8b8',roof:'flat',awning:'#3e7d5c',sign:'PLATFORM CAFE',verandah:true},back:'heritage',trees:['norfolk','pep','pep'],
      pal:{g0:'#6f8a3e',g1:'#7d9646',g2:'#8aa04e',g3:'#97aa58',g4:'#a3b262',dry:'#b8b070',path:'#cfc6b4',pathE:'#b8ae9a',gravel:'#a49c8e'}},
    cbd:{canopy:'modern',face:'concrete',lamp:'modern',bld:{style:'heritage',wall:'#e9dcc4',roof:'hip',roofColor:'#5a6a78',trim:'#ffffff',floors:2},
      side:{style:'shop',wall:'#d9d4cc',roof:'flat',awning:'#2f6f9a',sign:'NEWS & COFFEE',verandah:true},back:'city',trees:['fig','pep','fig'],
      pal:{g0:'#6a8a44',g1:'#78964c',g2:'#86a056',g3:'#93aa60',g4:'#a0b46a',dry:'#b0b07a',path:'#d4d0c8',pathE:'#bdb8ae',gravel:'#a8a49c'}},
    vp:{canopy:'tin',roof:'#a8aeb2',face:'brick',lamp:'heritage',bld:{style:'bungalow',wall:'#c96b4c',roof:'hip',roofColor:'#7a4a3a',trim:'#f4efe2',verandah:true},
      side:{style:'shop',wall:'#e6b98a',roof:'flat',awning:'#b34a32',sign:'CORNER DELI',verandah:true},back:'houses',trees:['gum','pep','bottle'],
      pal:{g0:'#6f8a3e',g1:'#7d9646',g2:'#8aa04e',g3:'#97aa58',g4:'#a3b262',dry:'#b8b070',path:'#cfc6b4',pathE:'#b8ae9a',gravel:'#a49c8e'}},
    air:{under:1,canopy:'modern',face:'concrete',lamp:'modern',bld:{style:'bigbox',wall:'#dfe6ec',roof:'flat',trim:'#ffffff',sign:'AIRPORT CENTRAL'},
      side:{style:'kiosk',wall:'#f4f2ec',roof:'flat',awning:'#2f6f9a',sign:'TRAVEL SHOP'},back:'airport',trees:['bottle','pep','gum'],
      pal:{g0:'#7a9048',g1:'#889a50',g2:'#96a45a',g3:'#a2ae64',g4:'#aeb86e',dry:'#c0b880',path:'#d8d6d0',pathE:'#c0beb6',gravel:'#aaa8a2'}},
    brk:{pave:'terracotta',canopy:'tin',roof:'#b8bcc0',face:'brick',lamp:'tin',bld:{style:'heritage',wall:'#e9c99a',roof:'hip',roofColor:'#b34a32',trim:'#f4e6cf',verandah:true},
      side:{style:'shop',wall:'#d98f6a',roof:'flat',awning:'#3e7d5c',sign:'RAILWAY STORE',verandah:true},back:'outback',trees:['gum','saltbush','gum'],
      pal:{g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',sandW:'#b8643c',sand:'#c86a3e',sandB:'#b85a32',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'}}};
  const TRK=-.82;/* ground level at the tracks; platforms and the forecourt are at 0 */
  function buildStation(k,G,K){const S0=ST[k],CX=S0.x,LK=LOOKS[k],G0={gammaOut:true};const two=S0.tracks.some(t=>t.p2),HW=two?28:23,UG=!!LK.under;/* UG: underground (Airport Central, Paul 12 Dec 2026) */
    const R0=new THREE.Group();R0.name='station_'+k;R0.position.set(CX,0,0);G.add(R0);G.__pxSkip=1;let seed=k.length*97+11;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
    const farZ=Math.min(...S0.tracks.map(t=>t.z));
    /* ground: low along the tracks, up at the platform level in front, a gentle bank behind */
    const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
    const hAt=(x,z)=>TRK+(-TRK)*sm((z-1.2)/1.4)+.9*sm((farZ-2.6-z)/4);
    const SK=STATIONKIT_ENGINE.create(Object.assign({heightAt:hAt,seed:seed},G0));R0.add(SK.root);
    /* parts list for checks (__RAIL2.STATIONS[k].parts: name + object), every Station Kit piece and building is listed */
    const parts=S0.parts=[];const reg=(n,o)=>{if(o)parts.push({n,o:o.g&&o.g.isObject3D?o.g:o});return o;};
    ['platform','canopy','gates','machine','bench','bin','board','clock','nameboard','lamp','shelter','footbridge','signal','planter','tunnel','pillar','escalator'].forEach(n=>{const f=SK[n];if(f)SK[n]=function(){return reg(n,f.apply(SK,arguments));};});
    /* tracks, platforms, canopies, wires */
    const P1={x1:-13,x2:13,z1:-3.05,z2:1.4},P2=two?{x1:-13,x2:13,z1:-10.4,z2:-5.6}:null;const rails={};
    S0.tracks.forEach(t=>{const tr=SK.track(-HW,HW,t.z,{y:TRK,buffer:t.end?1:0});rails[t.line]=tr.y;});
    SK.platform(P1.x1,P1.x2,P1.z1,P1.z2,{faces:[-1],face:LK.face,h:.82,pave:LK.pave});if(P2)SK.platform(P2.x1,P2.x2,P2.z1,P2.z2,{faces:[-1,1],face:LK.face,h:.82,pave:LK.pave});
    /* canopies end clear of the departures board (x -9.5) and, at Fremantle, of the overpass stairs (x 5.8+) (overlap check, 13 Dec 2026) */
    if(!UG){SK.canopy(-8,P2?5:9,-2.3,.7,{style:LK.canopy,color:LK.roof});if(P2)SK.canopy(-8,5,-9.6,-6.4,{style:LK.canopy,color:LK.roof});}
    if(S0.tracks.some(t=>t.line==='LOOP'))SK.catenary(-HW,HW,S0.tracks.find(t=>t.line==='LOOP').z,{side:P2?1:-1,y:TRK});
    /* the access gates and the forecourt */
    SK.platform(-15,15,P1.z2,6.2,{faces:[],face:'concrete',h:.82,pave:LK.pave});const GT=SK.gates(0,1.95,{n:4});
    /* night lights (Paul, 13 Dec 2026): a few warm point lights over the platforms and the forecourt (only the station Kip is in is drawn,
       so these never add up across stations); Airport Central is underground, its lights are always on; floor pools along it too */
    const LTS=[];S0.lts=LTS;{const at=[[-8,3.6,-1],[0,3.6,-1],[8,3.6,-1],[0,3.4,4]].concat(P2?[[-6,3.6,-8],[3,3.6,-8]]:[]);
      at.forEach(([x,y,z])=>{const L=new THREE.PointLight(UG?0xffc488:0xffe2b0,0,UG?18:15,1.4);L.position.set(x,y,z);L.castShadow=false;R0.add(L);LTS.push(L);});
      if(UG){for(let x=-11;x<=11;x+=5.5){SK.pool(x,0,-1.2,3,'#ffd090',.36);SK.pool(x,0,4.2,2.6,'#ffd090',.3);}}}SK.fence(-13,-2.75,1.95,{});SK.fence(2.75,13,1.95,{});
    SK.machine(-4.2,2.7,{ry:0});SK.machine(4.2,2.7,{ry:0});
    SK.nameboard(-5.5,-.9,S0.sign,{sub:P2?'Platform 1 · Loop line':'Platform 1',w:3.4});SK.nameboard(7.2,P2?1.4:-.9,S0.sign,{sub:P2?'Platform 1 · Loop line':'Platform 1',w:3.4});/* Fremantle: in front of the overpass stairs, by the fence (Paul, 13 Dec 2026) */
    let FB=null;/* Fremantle: a walkable pedestrian overpass to Platform 2 (Paul, 12 Dec 2026) */
    if(P2){SK.nameboard(-4,-8,S0.sign,{sub:'Platform 2 · Brick Town line',w:3.4,bg:'#8a2a1e'});FB=SK.footbridge(11,-8,-.4,{h:4.4,walk:true}).userData.walk;SK.nameboard(13.4,-4,'BRICK TOWN LINE',{sub:'Platform 2 · over the bridge',w:3.2,bg:'#8a2a1e',ry:-Math.PI/2});}
    (P2?[-7.5,-3,3.5]:[-11,-3,3.5,11]).forEach((x,i)=>SK.bench(x,.85,{ry:Math.PI}));(P2?[-5.2,1.5]:[-7,7]).forEach(x=>SK.bin(x,.9));SK.clock(-1.2,-1.6,{ry:0});
    if(!UG)for(let x=-12;x<=12;x+=6){if(P2&&x>5)continue;SK.lamp(x,-2.2,{style:LK.lamp});}if(P2)for(let x=-8.5;x<=10;x+=6.5){if(x>5)continue;SK.lamp(x,-8,{style:LK.lamp});}
    /* Paul, 14 Dec 2026: Platform 2 board left of the canopy, easy to read */const boards=S0.tracks.map(t=>({t,b:SK.board(t.p2?-11.3:-9.5,t.p2?-8.6:.45,{ry:0})}));
    /* the train network map board (Paul, 13 Dec 2026): tap it to see every line, open towns and future stops */
    {const mb=new THREE.Group();mb.position.set(-5.3,0,1.45);R0.add(mb);const pm=new THREE.MeshLambertMaterial({color:0x2f3a44});
      [-.75,.75].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.08,1.9,.08),pm);p.position.set(x,.95,0);mb.add(p);});
      const t=new THREE.CanvasTexture(netMapCanvas(k,192,128));t.magFilter=THREE.NearestFilter;const f=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.06,.06),[pm,pm,pm,pm,new THREE.MeshBasicMaterial({map:t}),pm]);f.position.set(0,1.45,0);mb.add(f);
      S0.mapBoard=mb;parts.push({n:'mapboard',o:mb});}
    SK.signal(-HW+3,S0.tracks[0].z+1.9,{y:TRK});SK.planter(UG?-5.6:-9,5.2);SK.planter(UG?5.6:9,5.2);
    if(!two&&!S0.tracks[0].end)SK.shelter(10,-1.2,{w:2.8});
    /* past the map edge: a soft smoky off-white instead of blue sky (Paul, 13 Dec 2026: 'สีขาวนวลควันบุหรี่จางๆ'): mist walls behind and
       beside the station (none on the camera side) and a floor of the same colour under everything */
    {const MC=0xece8df,mm=new THREE.MeshBasicMaterial({color:MC,fog:false}),mg=new THREE.Group();mg.name='station_mist';R0.add(mg);
      const wall=(w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mm);m.position.set(x,y,z);m.rotation.y=ry||0;m.__pxSkip=1;mg.add(m);};
      const bz0=farZ-16,W0=HW*2+70;wall(W0,90,0,30,bz0,0);[-1,1].forEach(e=>wall(160,90,e*(HW+6),30,bz0+80,-e*Math.PI/2));
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mm);fl.rotation.x=-Math.PI/2;fl.position.set(0,TRK-.6,0);fl.__pxSkip=1;mg.add(fl);}
    if(!UG)SK.fence(-HW,HW,farZ-2.6,{kind:'wire',y:TRK});
    /* underground: a cut-away box with tiled walls and tunnel mouths, pillars, escalators up to the terminal, earth all round */
    if(UG){const H=5.2,top=TRK+H,zb=farZ-2.6;SK.tunnel(-15,15,zb,6.6,{y:TRK,h:H,name:S0.sign,color:'#2f6f9a',tracks:S0.tracks.map(t=>t.z)});
      [-7.5,1.5,10].forEach(x=>SK.pillar(x,-.1,{h:top}));SK.escalator(9.5,4.3,{ry:Math.PI/2,len:5,h:top});SK.escalator(-9.5,4.3,{ry:-Math.PI/2,len:5,h:top});
      SK.nameboard(0,5.6,'↑ PERTH AIRPORT',{sub:'Departures · Arrivals · Exit',w:4.2,bg:'#2f6f9a'});
      const ug=new THREE.Group();R0.add(ug);const soil=new THREE.MeshLambertMaterial({color:0x7a5a3e}),grass=new THREE.MeshLambertMaterial({color:0x7d9646}),dk=new THREE.MeshLambertMaterial({color:0x1a1d20});
      const blk=(x1,x2,z1,z2,y1,y2)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x2-x1,y2-y1,z2-z1),[soil,soil,grass,soil,soil,soil]);m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.receiveShadow=true;ug.add(m);};
      blk(-70,70,zb-40,zb-.6,TRK-.3,top);[-1,1].forEach(e=>blk(e>0?16.3:-70,e>0?70:-16.3,zb-.6,30,TRK-.3,top));
      const tl=new THREE.MeshLambertMaterial({color:0xe6e8e4});const fw=new THREE.Mesh(new THREE.BoxGeometry(32.6,1.2,.4),tl);fw.position.set(0,.6,6.9);ug.add(fw);
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(400,300),dk);fl.rotation.x=-Math.PI/2;fl.position.y=TRK-.35;ug.add(fl);}
    /* the street out the front (Road Engine) */
    const RG=new THREE.Group();R0.add(RG);let N=null,gR=hAt;
    if(!UG)try{N=RoadEngine.create(Object.assign({scene:RG,heightAt:hAt,smooth:true},G0));N.road([[-HW-2,10.2],[HW+2,10.2]],{type:'street',footpath:true});N.build();gR=(x,z)=>N.groundAt?N.groundAt(x,z,hAt(x,z)):hAt(x,z);}catch(e){console.warn('rail2 road',e);}
    /* ground (Terrain Engine) */
    let TE=null;if(!UG)try{TE=TerrainEngine.create(Object.assign({size:[HW*2+8,farZ*-1+26],center:[0,(farZ+16)/2-4],res:.5,heightAt:gR,seaLevel:-40,noBeach:true,detail:true,palette:LK.pal,
        sandAt:k==='brk'?(x,z)=>Math.max(0,Math.min(1,.7+(Math.sin(x*.11+z*.07)*.5+Math.sin(x*.23-z*.19)*.3)*.5)):undefined,paths:[{pts:[[-HW,S0.tracks[0].z],[HW,S0.tracks[0].z]],w:4,kind:'gravel'}].concat(P2?[{pts:[[-HW,-12],[HW,-12]],w:4,kind:'gravel'}]:[])},G0));
      R0.add(TE.mesh);TE.mesh.receiveShadow=true;try{TE.setLayer&&TE.setLayer('pebbles',false);}catch(e){}}catch(e){console.warn('rail2 terrain',e);}
    /* buildings: the station building at the east end, a little shop at the west end, and the town behind the tracks */
    const BG=new THREE.Group();R0.add(BG);let BK=null;try{BK=BuildingKit.create(Object.assign({scene:BG,heightAt:()=>0},G0));}catch(e){}
    const bld=o=>{if(UG)return null;try{return reg('building',BK&&BK.build(o));}catch(e){console.warn('rail2 bld',e);return null;}};
    /* Look Lab ?stationpx: buildings made like Kip's café (pixel-kit skins, part 188-stationpx) */
    const PX=!UG&&window.__STPX&&__STPX.on&&__STPX.LOOK&&__STPX.LOOK[k]||null;
    const pxAt=(o,x,z,n,grpTo)=>{try{const g=__STPX.house(o);g.position.set(x,hAt(x,z)>-.1?0:hAt(x,z),z);(grpTo||BG).add(g);reg(n,g);return g;}catch(e){console.warn('stationpx',e);return null;}};
    if(PX&&PX.house){pxAt(PX.house,20.2,2.2,'building');pxAt(PX.side,-19.8,2.6,'building');}
    else{bld(Object.assign({x:19,z:2.8,rot:0,w:8,d:6.5,floors:1,sign:S0.title.toUpperCase(),steps:true},LK.bld));
    bld(Object.assign({x:-19,z:3,rot:0,w:5,d:5,floors:1},LK.side));}
    const backH=(x,z)=>hAt(x,z);const BB=new THREE.Group();R0.add(BB);let BK2=null;try{BK2=BuildingKit.create(Object.assign({scene:BB,heightAt:backH},G0));}catch(e){}
    const bb=o=>{if(UG)return null;try{return reg('backbuilding',BK2&&BK2.build(o));}catch(e){return null;}};const bz=farZ-8;
    const pxBack=PX&&PX.back&&{heritage:[-18,-9,0,9,18],houses:[-20,-12,-4,4,12,20],outback:[-16,16]}[LK.back];
    if(pxBack){pxBack.forEach((x,i)=>{const g=pxAt(PX.back(i),x,bz,'backbuilding',BB);if(g)g.position.y=hAt(x,bz);});}
    else if(LK.back==='city'){[-20,-9,3,15].forEach((x,i)=>bb({x,z:bz-2-(i%2)*3,rot:0,w:7,d:7,floors:8+i*3,style:i%2?'tower':'slab',glass:true,crown:['flat','spire','stepped','slant'][i%4]}));}
    else if(LK.back==='houses'){[-20,-12,-4,4,12,20].forEach((x,i)=>bb({x,z:bz,rot:0,w:5,d:5,floors:1,style:i%2?'bungalow':'cottage',wall:['#e8d8c0','#c96b4c','#f0e6d0'][i%3],roof:'hip',roofColor:['#7a4a3a','#5a6a78','#b34a32'][i%3]}));}
    else if(LK.back==='heritage'){[-18,-9,0,9,18].forEach((x,i)=>bb({x,z:bz,rot:0,w:7,d:6,floors:2,style:i%2?'terrace':'heritage',wall:['#efe3c4','#e8cf8e','#f3e6cf'][i%3],roof:'hip',roofColor:['#b34a32','#5a6a78'][i%2],verandah:i%2===0}));}
    else if(LK.back==='airport'){bb({x:2,z:bz-4,rot:0,w:30,d:10,floors:2,style:'bigbox',wall:'#e6ecf0',sign:'PERTH AIRPORT'});}
    else if(LK.back==='outback'){[-16,16].forEach((x,i)=>bb({x,z:bz,rot:0,w:5,d:4.5,floors:1,style:'cottage',wall:['#e9c99a','#d98f6a'][i],roof:'gable',roofColor:'#9aa0a6'}));}
    /* the street: lamps, a bus stop, bike racks, parked cars */
    let PR=null;if(!UG)try{const PG=new THREE.Group();R0.add(PG);PR=PropsEngine.create(Object.assign({scene:PG,heightAt:gR},G0));
      [()=>PR.along('lamp',[[-HW,8],[HW,8]],9),()=>PR.add('busstop',-8,7.8,{rot:0}),()=>PR.add('bikerack',8,6.6,{rot:0}),()=>PR.add('bikes',8,6.6,{rot:0}),()=>PR.add('bin',-3,7.6),()=>PR.add('bench',12.5,7.6,{rot:Math.PI})].forEach(f=>{try{f();}catch(e){}});}catch(e){console.warn('rail2 props',e);}
    const VG=new THREE.Group();R0.add(VG);let V=null;try{V=VehicleEngine.create(Object.assign({scene:VG,heightAt:gR},G0));
      const cars=['sedan','hatch','ute','van','suv','sedan'].filter(c=>V.KINDS[c]);(UG?[]:[-18,-13,4,13,22]).forEach((x,i)=>{try{V.add(cars[i%cars.length]||'sedan',x,11.4,{rot:Math.PI,seed:i+seed});}catch(e){}});}catch(e){console.warn('rail2 vehicles',e);}
    /* trains: Vehicle Engine sets, placed by the clock every frame */
    const trains=S0.tracks.map(t=>{let v=null;try{v=t.line==='LOOP'?V.add('perthtrain',0,t.z,{cars:3}):V.add('suburban',0,t.z,{cars:2,color:'#c8402e',accent:'#f2d27a',accent2:'#5a2614'});}catch(e){console.warn('rail2 train',e);}
      if(!v)return{t,v:null};const lens=v.cars.map(C=>(C.userData.L||4.6));const len=lens.reduce((a,b)=>a+b,0)+(lens.length-1)*.25;v.cars.forEach(C=>C.visible=false);return{t,v,lens,len};});
    S0.trains=trains;
    /* doors that open (ride scene, part 188-ride2): a dark doorway grows from the middle of each door, both sides of every car */
    const doorFx=(o,d)=>{if(!o.df){o.df=[];const per=o.t.line==='LOOP'?[-4.6*.3,4.6*.18]:[-1.1,1.1],w=o.t.line==='LOOP'?.54:.5,zz=o.t.line==='LOOP'?.70:.68,hh=o.t.line==='LOOP'?1.12:.95,yy=o.t.line==='LOOP'?1.03:.95;
        const mt=new THREE.MeshBasicMaterial({color:0x262c33});o.v.cars.forEach(C=>per.forEach(dx=>[-1,1].forEach(sd=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,.03),mt);m.position.set(dx,yy,sd*zz);m.visible=false;C.add(m);o.df.push(m);})));}
      for(const m of o.df){m.visible=d>.02;m.scale.x=Math.max(.01,d);}};
    const placeTrain=(o,x,dir)=>{let off=-o.len/2;o.v.cars.forEach((C,i)=>{const L=o.lens[i];const cx=x-dir*(off+L/2);C.position.set(cx,rails[o.t.line],o.t.z);C.rotation.y=dir>0?0:Math.PI;C.visible=true;off+=L+.25;});};
    /* trees and tufts (Foliage + Tree Engines), kept off the tracks, platforms, street and buildings */
    const busy=(x,z)=>(z>farZ-3&&z<6.6&&x>-HW-1&&x<HW+1)||(z>6.4&&z<15)||(Math.abs(x-19)<5.5&&z>-1&&z<7)||(Math.abs(x+19)<3.6&&z>0&&z<6)||(z<bz+5&&z>bz-12&&Math.abs(x)<24&&LK.back!=='outback');
    let F=null;if(!UG)try{const FG=new THREE.Group();R0.add(FG);F=FoliageEngine.create(Object.assign({treeEngine:typeof TreeEngine!=='undefined'?TreeEngine:null,scene:FG,bounds:[-HW-4,farZ-14,HW+4,16],heightAt:gR,
        kindAt:(x,z)=>busy(x,z)?'none':'grass',keepOut:busy,density:{tuft:k==='brk'?.5:.35,flower:.03,bush:.03,tree:0},radius:40},G0));
      try{['flowers','wildflowers','reeds','litter','fallingleaves'].forEach(n=>F.setLayer&&F.setLayer(n,false));}catch(e){}
      const spots=[[-24,6],[-25,-1],[24,7.5],[-21,14],[-10,14.5],[2,14],[15,14.5],[26,13],[-22,farZ-6],[-8,farZ-5],[8,farZ-6],[22,farZ-5]];
      spots.forEach(([x,z],i)=>{if(busy(x,z))return;try{F.addTree(x,z,{kind:LK.trees[i%LK.trees.length],size:.7+rnd()*.4});}catch(e){}});}catch(e){console.warn('rail2 foliage',e);}
    /* people: townsfolk on the footpath, passengers strolling the platform */
    let LF=null;try{const LG=new THREE.Group();R0.add(LG);LF=LifeEngine.create(Object.assign({scene:LG,heightAt:(x,z)=>((z>P1.z1&&z<P1.z2)||(P2&&z>P2.z1&&z<P2.z2))&&Math.abs(x)<13?0:gR(x,z)/* Platform 2 walkers on the platform, not sunk to track level (Paul, 13 Dec 2026) */,kindAt:()=>'path',water:()=>false,bounds:[-HW,farZ,HW,14],
        paths:(UG?[]:[[[-HW,8.6],[HW,8.6]]]).concat([[[-11,-1.6],[5,-1.6]]]).concat(P2?[[[-10,-8],[10,-8]]]:[])},G0));LF.spawn('walker',k==='cbd'?9:6);}catch(e){console.warn('rail2 life',e);LF=null;}
    if(PX)try{__STPX.skin(SK.root,PX);}catch(e){console.warn('stationpx skin',e);}
    /* walking: the platforms (inside the gates), never past the yellow line */
    /* the overpass: stairs up from each platform, the deck across the tracks; rails beside the stairs, no walking under the bridge */
    const fbH=(lx,z)=>{if(!FB)return null;const band=zz=>Math.abs(z-zz)<.6&&lx>=FB.foot-.2&&lx<=FB.top+.1;
      if(band(FB.z1)||band(FB.z2))return FB.h*Math.max(0,Math.min(1,(lx-FB.foot)/FB.run));if(lx>=FB.top-.05&&lx<=FB.d1-.1&&z>=FB.z1-.6&&z<=FB.z2+.6)return FB.h;return null;};
    K.h=(x,z)=>{const h=fbH(x-CX,z);return h==null?0:h;};
    K.walk=(x,z)=>{const lx=x-CX;if(Math.abs(lx)>12.6)return false;
      if(FB){if(fbH(lx,z)!=null)return true;if(lx>FB.top-.4)return false;for(const zz of[FB.z1,FB.z2])if(lx>FB.foot+.5&&Math.abs(z-zz)<1.1)return false;}if(z>P1.z1+.85&&z<1.75){for(const s of SK.solids)if(Math.hypot(lx-s[0],z-s[1])<s[2])return false;return true;}
      if(z>2.35&&z<5.9&&Math.abs(lx)<13.4&&!(UG&&Math.abs(lx)>6.8)){for(const s of SK.solids)if(Math.hypot(lx-s[0],z-s[1])<s[2])return false;return true;}/* the forecourt, outside the gate line (Paul, 13 Dec 2026: tap the gate to go in) */
      if(P2&&z>P2.z1+.85&&z<P2.z2-.85){for(const s of SK.solids)if(Math.hypot(lx-s[0],z-s[1])<s[2])return false;return true;}return false;};
    K.arrive=[CX,1.1];SAFE_SPOTS[S0.z]=[K.arrive];
    const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    S0.state=t=>{const L=RAIL2[t.line],i=L.ids.indexOf(k);const ov=RAIL2.ov[k+t.line];let r=lineAt(L,i,now());
      if(ov&&ov.board){/* ride scene (part 188-ride2): doors stay open while Kip steps on, close, then the train leaves */const e=now()-ov.t0,H=ov.hold;
        if(e<H)r={vis:{ph:'dwell',q:e<H-1.4?5:L.DW-.4-(H-e)},eta:r.eta,DW:L.DW};else if(e<H+RAIL2.TOUT)r={vis:{ph:'out',u:(e-H)/RAIL2.TOUT},eta:r.eta,DW:L.DW};else delete RAIL2.ov[k+t.line];}
      else if(ov){const e=now()-ov.t0;if(e<5)r={vis:{ph:'dwell',q:L.DW-5+e},eta:r.eta,DW:L.DW};else if(e<5+RAIL2.TOUT)r={vis:{ph:'out',u:(e-5)/RAIL2.TOUT},eta:r.eta,DW:L.DW};else delete RAIL2.ov[k+t.line];}
      return r;};
    let bt=0,tt=0;
    K.tick=(dt)=>{dt=Math.min(.05,dt||.016);tt+=dt;const nt=typeof NIGHT!=='undefined'?NIGHT:0,D=RAIL2.RUN;
      for(const o of trains){if(!o.v)continue;const r=S0.state(o.t),v=r.vis,[ad,dd]=dirs(o.t.line,k);
        if(!v){o.v.cars.forEach(C=>C.visible=false);continue;}let x=0;if(v.ph==='in')x=-ad*D*(1-v.u)*(1-v.u);else if(v.ph==='out')x=dd*D*v.u*v.u;
        placeTrain(o,x,v.ph==='out'?dd:ad);
        if(RAIL2.doorFx)doorFx(o,v.ph==='dwell'?doorsOf(v.q,r.DW):0);}
      if(GW){GW.t=now()-GW.t0;const u=Math.min(1,GW.t/GW.T),op=Math.min(1,GW.t/.25,(GW.T+.35-GW.t)/.25);try{GT.userData.open(Math.max(0,op),GW.lane);}catch(e){}
        if(GW.walk){const e=u*u*(3-2*u);transit=true;player.x=GW.x0+(GW.x1-GW.x0)*e;player.z=GW.z0+(GW.z1-GW.z0)*e;if(Math.abs(GW.x1-player.x)>.05)player.face=GW.x1>player.x?1:-1;try{player.mesh.position.set(player.x,0,player.z);player.mesh.scale.x=player.face;}catch(e){}}
        if(GW.t>=GW.T+.35){const f=GW.done,w=GW.walk;GW=null;try{GT.userData.open(0);}catch(e){}if(w)transit=false;if(f)f();}}
      SK.cut(player.x-CX,player.z);{const dk=UG?Math.max(nt,.8):nt,li=Math.max(0,Math.min(1,(dk-.15)/.5));for(const L of LTS)L.intensity=(RAIL2.LI||(UG?.4:.25))*li;SK.tick(dt,dk);}try{TE&&TE.update(tt);}catch(e){}try{if(V){V.night=nt;V.update(tt,dt);}}catch(e){}try{if(PR){PR.night=nt;PR.update(tt);}}catch(e){}
      try{F&&F.update(tt,player.x-CX,player.z,{push:[player.x-CX,player.z]});}catch(e){}if(LF)try{LF.update(tt,dt,{night:nt});}catch(e){}
      bt-=dt;if(bt<=0){bt=1;for(const {t,b} of boards){const L=RAIL2[t.line],r=S0.state(t),i=L.ids.indexOf(k),n=L.ids.length,v=r.vis;
          const st=v&&v.ph==='dwell'?['BOARDING NOW','#60e080']:v&&v.ph==='in'?['ARRIVING','#ffb020']:v&&v.ph==='out'?['DEPARTED','#ffb020']:['in '+fmt(r.eta),'#ffb020'];
          b.set([L.name.toUpperCase(),'Next stop: '+ST[L.ids[(i+1)%n]].sign,st]);}}};
    /* the access gates (Paul, 13 Dec 2026: 'ตอนเดินจากในเมืองเข้าสถานีให้ต้องกดประตูตั๋วด้วย'): tap on from the forecourt and Kip walks
       through the nearest lane while its flaps fold back; from the platform side the flaps open, then the way out to the town */
    let GW=null;S0.gw=()=>GW;const gateThrough=(dir,done)=>{if(GW)return;const L0=GT.userData.lanes||[CX];let lane=0,bd=1e9;L0.forEach((lx,i)=>{const d=Math.abs(CX+lx-CX-(player.x-CX));if(d<bd){bd=d;lane=i;}});
      const gx=CX+(L0[lane]||0);if(dir>0){GW={t:0,t0:now(),T:1.1,lane,walk:true,x0:player.x,z0:player.z,x1:gx,z1:.9,done:()=>{toast('Beep! Tapped on · '+S0.title,1.6);if(typeof save==='function')save();}};}
      else GW={t:0,t0:now(),T:.45,lane,walk:false,done};};
    /* tap points: board, wait, stairs between platforms, the gate out */
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      if(brewAllowed()&&k==='fre'&&BW01.stage()===0)
        TT.push({x:CX+2,z:4.2,r:2.8,label:'Talk to Stationmaster Fenn',act:()=>{try{if(window.__NGFREO&&__NGFREO.fennAny)return __NGFREO.fennAny();}catch(e){}if(!BW01.fennStart())BW01.log();}});
      for(const o of trains){const t=o.t,r=S0.state(t),v=r.vis,L=RAIL2[t.line];
        const onIt=t.p2?(P2&&player.z<P2.z2&&player.z>P2.z1):(player.z>P1.z1&&player.z<2);if(!onIt)continue;
        if(v&&v.ph==='dwell'&&doorsOf(v.q,r.DW)>.85){for(let ci=0;ci<L.cars;ci++){const cx=CX+(ci-(L.cars-1)/2)*5.2;TT.push({x:cx,z:t.pz,r:2.6,label:'Board · '+L.name+' · pick a stop',act:()=>RAIL2.boardMenu(k,t.line)/* through RAIL2 so the world map can wrap it */});}}
        else TT.push({x:CX,z:t.pz+.4,r:9,disabled:true,label:v&&v.ph==='in'?'Train arriving · stand behind the yellow line':v&&v.ph==='out'?'Train leaving · next in '+fmt(r.eta):L.name+' · next train in '+fmt(r.eta),act:()=>{}});}
      TT.push({x:CX-5.3,z:1.0,r:1.3,label:'🗺 Train network map',act:()=>RAIL2.openNetMap(k)});
      if(player.z>1.95){TT.push({x:CX,z:2.45,r:2.2,label:'🎫 Gate · tap on to the platforms',act:()=>gateThrough(1)});}
      else{const lk=RAIL2.townLock?RAIL2.townLock(k):S0.lock;TT.push({x:CX,z:1.45,r:1.7,label:lk?'Gate · '+lk:'🎫 Gate · out to '+S0.townName,act:()=>{if(lk){gateOut(k);return;}gateThrough(-1,()=>gateOut(k));}});}
      if(k==='fre')TT.push({x:CX-6.2,z:1.3,r:1.6,label:'Ferry to Rottnest · '+HUBS.ferry.fare+'c',act:()=>{if(transit||VISIT)return;if(!pay(HUBS.ferry.fare))return;hubGo('ferry','island');}});};}

  /* ===== train network map: every line, which towns are open, and what is still to come ===== */
  const NET={pos:{fre:[90,190],cbd:[270,70],vp:[450,120],air:[400,285],brk:[110,40]},
    future:[{n:'Brick Outpost',sub:'the port · the Brick Town line runs on past Brick Town',p:[250,18],from:'brk',line:'BR'},
            {n:'New suburb station',sub:'between Victoria Park and the airport',p:[470,215],on:['vp','air'],line:'LOOP'}],
    col:{LOOP:'#1d8a8a',BR:'#c8402e'}};
  function netState(k){const lk=RAIL2.townLock?RAIL2.townLock(k):ST[k].lock;if(!lk)return['open','Town open','#3ab26a'];
    return /soon/.test(lk)?['soon','Opens soon','#9aa0a6']:['station','Station only · '+lk,'#e0a030'];}
  function netMapCanvas(here,W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),sx=W/540,sy=H/320;
    x.fillStyle='#f4efe2';x.fillRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';const P=k=>[NET.pos[k][0]*sx,NET.pos[k][1]*sy];
    const line=(pts,c,w,dash)=>{x.strokeStyle=c;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.setLineDash([]);};
    line(['fre','cbd','vp','air','fre'].map(P),NET.col.LOOP,Math.max(2,6*sx));line(['fre','brk'].map(P),NET.col.BR,Math.max(2,6*sx));
    NET.future.forEach(f=>{const q=[f.p[0]*sx,f.p[1]*sy];if(f.from)line([P(f.from),q],NET.col[f.line],Math.max(1,4*sx),[6*sx,6*sx]);x.fillStyle='#ffffff';x.strokeStyle='#9aa0a6';x.lineWidth=Math.max(1,3*sx);x.beginPath();x.arc(q[0],q[1],8*sx,0,7);x.fill();x.stroke();});
    Object.keys(NET.pos).forEach(k=>{const[q0,q1]=P(k),st=netState(k);x.fillStyle='#ffffff';x.strokeStyle=st[2];x.lineWidth=Math.max(2,5*sx);x.beginPath();x.arc(q0,q1,12*sx,0,7);x.fill();x.stroke();
      if(k===here){x.fillStyle='#e8402e';x.beginPath();x.arc(q0,q1,6*sx,0,7);x.fill();}
      x.fillStyle='#1d2226';x.font='bold '+Math.max(7,15*sx|0)+'px sans-serif';x.textAlign='center';x.fillText(ST[k].title.replace(' Station',''),q0,q1+(k==='brk'||k==='cbd'?-18:30)*sy);});
    return c;}
  RAIL2.openNetMap=function(here){let ov=document.getElementById('r2net');if(ov)ov.remove();ov=document.createElement('div');ov.id='r2net';
    ov.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(20,24,28,.55);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    const card=document.createElement('div');card.style.cssText='background:#fbf6ea;border:4px solid #7a5a3a;border-radius:16px;padding:12px 14px;width:min(94vw,640px);max-height:92vh;overflow:auto;color:#2a2230;box-shadow:0 8px 30px rgba(0,0,0,.35)';
    const cv=netMapCanvas(here,1080,640);cv.style.cssText='width:100%;height:auto;border-radius:10px;border:2px solid #d8c8a8;display:block';
    const row=(dot,t,sub)=>'<div style="display:flex;gap:8px;align-items:flex-start;margin:3px 0"><span style="flex:none;width:12px;height:12px;margin-top:3px;border-radius:50%;border:3px solid '+dot+';background:#fff"></span><div><b>'+t+'</b>'+(sub?'<div style="font-size:12px;opacity:.75">'+sub+'</div>':'')+'</div></div>';
    let list='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 14px;margin-top:8px;font-size:14px">';
    ['fre','cbd','vp','air','brk'].forEach(k=>{const st=netState(k);list+=row(st[2],ST[k].title+(k===here?' · you are here':''),(k==='brk'?'Brick Town line':'Loop line'+(k==='fre'?' + Brick Town line':''))+' · '+st[1]);});
    NET.future.forEach(f=>{list+=row('#9aa0a6',f.n+' · coming later',f.sub);});list+='</div>';
    card.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><b style="font-size:18px">🗺 Train network</b><button id="r2netX" style="border:0;border-radius:10px;background:#7a5a3a;color:#fff;padding:6px 14px;font-weight:700;font-size:15px">Close</button></div>';
    card.appendChild(cv);const leg=document.createElement('div');leg.innerHTML='<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;font-size:13px"><span><b style="color:'+NET.col.LOOP+'">━━</b> Loop line (goes round and round)</span><span><b style="color:'+NET.col.BR+'">━━</b> Brick Town line (Fremantle Platform 2)</span><span>┅ coming later</span><span style="color:#e8402e">● you are here</span></div>'+list;card.appendChild(leg);
    ov.appendChild(card);document.body.appendChild(ov);const close=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)close();};card.querySelector('#r2netX').onclick=close;};
  /* ===== moving between maps ===== */
  function fadeTo(x,z,msg,fn){if(transit||VISIT)return;transit=true;fadeTarget=.95;player.bike=false;player.carry=null;player.lying=false;
    setTimeout(()=>{try{if(fn)fn();}catch(e){console.error(e);}player.x=x;player.z=z;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;if(msg)toast(msg,2.2);save();},700);}
  function hop(x,z,msg){fadeTo(x,z,msg);}
  /* the town end of each gate: where Kip comes out, and the spot in the town that leads back in */
  function townSpot(k){const S0=ST[k];if(k==='brk'){try{tripEnsure('brk');}catch(e){}const P=TRIPS.brk;return P&&P.K?P.K.arrive:[1945,-22];}
    const st=HUBS.train.stops[S0.town];return st?hqTpSpot(st.x,st.z):SAFE_SPOTS[S0.town]?SAFE_SPOTS[S0.town][0]:[0,0];}
  function gateOut(k){const S0=ST[k],lk=RAIL2.townLock?RAIL2.townLock(k):S0.lock;if(lk){toast('🔒 '+lk+'. You can still ride the trains from here.',2.8);return;}
    if(typeof PASS_ZONES!=='undefined'&&PASS_ZONES.includes(S0.town)&&typeof needPass==='function'&&needPass(S0.town))return;
    if(k==='brk'&&window.__BRICK&&typeof __BRICK.enter==='function'){__BRICK.enter();return;}/* Brick Town's own way in: builds the map, Kip at the station front */
    const [x,z]=townSpot(k);fadeTo(x,z,S0.townName,()=>{S.seenZ=S.seenZ||{};S.seenZ[S0.town]=1;});}
  /* for other parts (the world map): which line joins two stations, and a paid trip between them */
  function lineFor(a,b){for(const ln of['LOOP','BR'])if(RAIL2[ln].ids.includes(a)&&RAIL2[ln].ids.includes(b))return ln;return null;}
  function trip(a,b){const ln=lineFor(a,b);if(!ln||a===b)return false;const L=RAIL2[ln],n=L.ids.length,s=((L.ids.indexOf(b)-L.ids.indexOf(a))%n+n)%n;
    if(!pay(HUBS.train.fare))return false;hideOverlays();RAIL2.ride(a,b,ln,s*L.mins);return true;}
  RAIL2.enter=function(k){const S0=ST[k];if(!S0)return;try{tripEnsure(S0.z);}catch(e){}fadeTo(S0.x,4.2,S0.title+' · tap your card at the gates to go in',()=>{try{tripEnsure(S0.z);}catch(e){}});};
  /* boarding: pick a stop on this line; Kip steps off at that platform beside the train */
  function boardMenu(k,line){const L=RAIL2[line],i=L.ids.indexOf(k),n=L.ids.length,H=HUBS.train;
    const opts=[];for(let s=1;s<n;s++){const d=L.ids[(i+s)%n];opts.push({id:'r2'+d,name:ST[d].title,note:'About '+(s*L.mins)+' min'+(n>2?' · '+s+(s>1?' stops':' stop'):''),fare:H.fare,lock:null,ride:()=>RAIL2.ride(k,d,line,s*L.mins)});}
    openTravel('Where to?',ST[k].title+' · '+L.name,opts,line==='LOOP'?'One fare, any stop on the loop. The train keeps going round.':'The Brick Town line runs between Fremantle and Brick Town.');}
  function ride(from,to,line,mins){const D=ST[to],t=D.tracks.find(t=>t.line===line);if(typeof rideLog==='function')rideLog('train',to);toast('Doors closing…',1.4);
    const bwOwner=S;
    fadeTo(D.x-2+Math.random()*4,t.pz+(t.p2?.6:.4),D.title+' · mind the gap!',()=>{try{tripEnsure(D.z);}catch(e){}S.time+=mins;RAIL2.ov[to+line]={t0:now()};S.seenZ=S.seenZ||{};S.seenZ[D.z]=1;BW01.arrived(from,to,line,bwOwner);});}
  /* ===== stations open, towns may be locked (Paul, 12 Dec 2026: 'train station ทุกสถานีสามารถไปได้ แต่เข้าเมืองไม่ได้ถ้ายัง lock อยู่') =====
     The Brick Town line starts the ferry to Fremantle: a player whose Fremantle is still locked (no Perth Pass, or the ferry company not
     bought) rides the ferry straight into Fremantle Station for the trains; the station's gate says the town is locked; a ferry back to
     Rottnest leaves from the station. Every station is reachable by train; each town's gate checks its own lock. */
  const brickOn=()=>{try{return !!((S.storyIntro&&S.storyIntro['brick:0'])||(S.brick&&S.brick.visited)||(S.seenZ&&S.seenZ.brk));}catch(e){return false;}};
  const freoTownOpen=()=>{try{return (typeof freoUnlocked!=='function'||freoUnlocked())&&(typeof hasPass!=='function'||hasPass());}catch(e){return true;}};
  RAIL2.townLock=k=>{const S0=ST[k];if(S0.lock)return S0.lock;if(S0.town==='freo'&&!freoTownOpen())return typeof hasPass==='function'&&!hasPass()?'Fremantle needs the Perth Pass':'Fremantle opens later in the story';return null;};
  function ferryToStation(){if(typeof rideLog==='function')rideLog('ferry','freo');toast('Ferry to Fremantle…',1.6);
    /* Paul, 13 Dec 2026: ferry arrivals land on the forecourt, outside the gates */fadeTo(ST.fre.x,4.2,'Fremantle Station · tap your card at the gates to go in',()=>{try{tripEnsure(ST.fre.z);}catch(e){}S.time+=HUBS.ferry.mins||35;});}
  {const _oh=openHub;openHub=function(mode,from){if(mode!=='ferry')return _oh.apply(this,arguments);const _ot=openTravel;
    openTravel=function(t,sub,opts,cta){opts=(opts||[]).map(o=>{if(!o||o.id!=='freo'||o.here)return o;/* Paul, 13 Dec 2026: the ferry to Fremantle always lands at Fremantle Station, never in the town map (the town is reached through the station gate) */
        return Object.assign({},o,{id:'r2freferry',name:'Fremantle Station · trains',lock:null,note:'About '+(HUBS.ferry.mins||35)+' min · trains to Brick Town and Perth; the town is through the station gate',ride:ferryToStation});});
      return _ot.call(this,t,sub,opts,cta);};
    try{return _oh.apply(this,arguments);}finally{openTravel=_ot;}};}
  RAIL2.ferryToStation=ferryToStation;
  /* underground stations (Airport Central) are lit by warm lamps, not the sky (Paul, 13 Dec 2026: 'ทำไมสว่างจัง ... ทำให้เป็นแสง warm light') */
  {const _at=applyTime;applyTime=function(){_at.apply(this,arguments);try{const z=zoneOf(player.x),k=z&&z.slice(0,2)==='r2'?z.slice(2):null;
    if(!k||!LOOKS[k]||!LOOKS[k].under||RAIL2.ugOff)return;const U=RAIL2.UG||{sun:.3,hemi:.42};
    sun.intensity=Math.min(sun.intensity,1)*U.sun;sun.color.set(0xffcf9e);hemi.intensity*=U.hemi;hemi.color.set(0xffe4c4);hemi.groundColor.set(0x5a3c24);}catch(e){}};}
  /* ===== in the town maps: the old station door becomes the way into the station map ===== */
  {const _ct=cbdTargets;cbdTargets=function(T){_ct(T);let zq;try{zq=zoneOf(player.x);}catch(e){return;}
    for(let i=T.length-1;i>=0;i--){const l=T[i]&&T[i].label;if(typeof l==='string'&&(l.indexOf(HUBS.train.many+' · ')===0||l.indexOf('Train to the Airport')===0||l.indexOf('Train to Perth Station')===0))T.splice(i,1);}
    for(const k in ST){const S0=ST[k];if(S0.town!==zq)continue;const st=HUBS.train.stops[S0.town];if(!st)continue;
      T.push({x:st.x,z:st.z,r:1.6,label:'Enter '+S0.title+' · trains',act:()=>RAIL2.enter(k)});}};}
  window.__RAIL2=RAIL2;Object.assign(RAIL2,{lineAt,ride,gateOut,boardMenu,lineFor,trip});
  /* the lab: once a game is running, drop Kip in Fremantle Station's hall (once per page load) */
  /* Start at Fremantle Station (Paul, 19 Dec 2026: 'อยากให้เกมเริ่มต้นที่ Fremantle station เพราะเป็น map ที่โหลดไว และเป็นศูนย์กลาง'): a continued save whose Island life is done opens at the station forecourt, not on Rottnest. New games, the Island Builder return, Look Lab links and ?startisland stay on the island. */
  /* No glimpse of Rottnest, and the start map follows the save (Paul, 20 Dec 2026: 'ระบบยังพามาเริ่มที่ rottnest island ประมาณ 1-2 วินาทีก่อนโหลด frementle station ... เริ่ม map ที่ Fremantle station หรือ fern falls ตาม save ล่าสุด'):
     a start cover (the place's painting) goes up with startGame and stays over the island veil and the hop until Kip stands in the start map.
     save() records the map Kip is in as S.lz; since 20 Dec 2026 a save starts in that map (canGo/goTo below), Fern Falls as before; locked or unknown maps start at Fremantle Station.
     Talk lines that open on the island while the cover is up are held and played in the start map. With nobody signed in a Fern Falls save goes straight to the station.
     ?nostartcover = no cover. window.__START. */
  (function(){try{if(RAIL2.lab||/[?&#]startisland\b/.test(location.search+location.hash))return;let want=false,viaHome=false,dest='fre',settled=false,arriving=false,t0=0,tReady=0,tBlock=0,cover=null;
    const ST0=window.__START={get dest(){return dest;},get cover(){return !!cover;},get settled(){return settled;}};
    const COVER=!/[?&#]nostartcover\b/.test(location.search+location.hash);
    const clean=!/[?&](?!lang=|resume=|signin|gems=)[^=&#]+/.test(location.search)&&!/\/editor\//.test(document.referrer||'');
    const PIC={fre:['art/scenes/freo-station.webp','Fremantle Station'],fern:['art/scenes/serpentine.webp','Fern Falls'],
      island:['art/scenes/rottnest-jetty-fishing.webp','Rottnest Island'],srp:['art/scenes/serpentine.webp','Serpentine Falls'],brk:['art/scenes/brick-town.webp','Brick Town'],
      outpost:['art/scenes/brick-town.webp','Brick Outpost'],freo:['art/scenes/freo-street.webp','Fremantle'],timber:['art/scenes/serpentine.webp','Timber Town'],cer2:['art/scenes/esperance.webp','Cervantes']};
    /* Postie Ken start point (S.home, part 188-postie): any town Ken stands in; r2fre = Fremantle Station (the default) */
    const homeOk=h=>{try{return !!(window.__POSTIE&&__POSTIE.canGo&&__POSTIE.canGo(h));}catch(e){return false;}};
    /* Last map (Paul, 20 Dec 2026: 'ถ้าเล่นแล้วปิดเปิดเกมใหม่ ให้เริ่มจาก map ล่าสุด'): every map with a way in starts where the save was made (its arrival spot);
       a map that is locked, not live or has no way in falls back to Fremantle Station. ?nolastmap = the old rule (Fern Falls or the station). */
    const LASTMAP=!/[?&#]nolastmap\b/.test(location.search+location.hash);
    const picFor=z=>{if(PIC[z])return PIC[z];let n=null;try{n=WREG.name(z);}catch(e){}if(!n){try{n=TOWN_NAME[z];}catch(e){}}
      const art=z==='island'||z==='farm'||z==='qshed'?'rottnest-jetty-fishing':/^(srp|s|t|fern)/.test(z)?'serpentine':/^(brk|b|outpost)/.test(z)?'brick-town':/^(f|cer|rcoast|lan|pin)/.test(z)?'freo-street':'freo-station';
      return ['art/scenes/'+art+'.webp',n||'Fremantle Station'];};
    function canGo(z){try{if(!z||z==='island'||z==='fre')return true;if(/^fern/.test(z))return true;
      if(/^r2/.test(z))return z!=='r2car'&&!!RAIL2.STATIONS[z.slice(2)];
      if(z==='brk')return !!(window.__BRICK&&__BRICK.enter);if(z==='farm')return !!(window.__FARM&&__FARM.enter);if(z==='qshed')return !!(window.__QSHED&&__QSHED.enter);
      if(!TRIPS[z]||!TRIPS[z].K||!TRIPS[z].K.arrive)return false;
      const E=window.__EDGES;if(E&&E.maps&&E.maps[z]){if(!E.ok(z))return false;if(E.gated&&E.gated[z]&&!E.opened(z))return false;}
      if(z==='outpost'){try{if(__OUTPOST.locked())return false;}catch(e){}}
      return true;}catch(e){return false;}}
    function goTo(z){if(/^r2/.test(z)){RAIL2.enter(z.slice(2));return;}
      if(z==='brk'){__BRICK.enter();return;}if(z==='farm'){__FARM.enter();return;}if(z==='qshed'){__QSHED.enter();return;}
      tripEnsure(z);const a=TRIPS[z].K.arrive;EDGES.hop(a[0],a[1],null,z);}
    function coverOn(d){if(!COVER)return;coverOff(true);const p=picFor(d);cover=document.createElement('div');cover.id='startCover';
      cover.style.cssText='position:fixed;inset:0;z-index:57;background:#20303a url('+p[0]+') center/cover no-repeat;display:grid;place-items:end center;transition:opacity .55s;pointer-events:auto';
      cover.innerHTML='<div style="margin:0 0 9vh;padding:9px 20px;border-radius:999px;background:rgba(30,22,14,.72);color:#fff3d6;font:700 17px Kanit,system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 3px 0 rgba(0,0,0,.25)">'+p[1]+'…</div>';document.body.appendChild(cover);}
    function coverOff(now){const c=cover;cover=null;if(!c)return;if(now){c.remove();return;}c.style.opacity='0';c.style.pointerEvents='none';setTimeout(()=>c.remove(),650);}
    const fernOk=()=>{try{return FERN.on&&!!TRIPS.fern;}catch(e){return false;}};
    const signedIn=()=>{try{return !!(AUTH&&AUTH.s);}catch(e){return false;}};
    /* talk lines that would open on the island under the cover (story intros on a timer) wait and play in the start map */
    const heldSay=[];const _say0=say;say=function(lines,done){try{if(cover&&(want||arriving)&&running&&zoneOf(player.x)==='island'){heldSay.push([lines,done]);return;}}catch(e){}return _say0.apply(this,arguments);};
    ST0.held=heldSay;
    /* start order (Paul, 20 Dec 2026): the last map (LASTMAP) first; Ken's start point (S.home) only when the last map cannot be reached; else Fremantle Station */
    const _sg=startGame;startGame=function(data){const lz=data&&data.lz;const r=_sg.apply(this,arguments);try{if(clean&&!VISIT&&!LIVE){want=true;settled=false;arriving=false;viaHome=false;const hm=data&&data.home;if(/^fern/.test(lz||''))dest='fern';else if(LASTMAP&&lz&&canGo(lz))dest=lz;else if(hm&&hm!=='r2fre'){dest=hm==='fern'?'fern':hm;viaHome=dest!=='fern';}else dest='fre';t0=performance.now();tReady=0;tBlock=0;if(dest==='island'&&!viaHome){want=false;arriving=false;settled=true;}else coverOn(dest);}}catch(e){}return r;};
    /* the save remembers where Kip is (only once the start move is over, so the first seconds on the island never overwrite it) */
    const _sv=save;save=function(){try{if(settled&&running&&!transit&&!VISIT&&!LIVE)S.lz=zoneOf(player.x);}catch(e){}return _sv.apply(this,arguments);};
    (function go(){let d=800;try{const now=performance.now();
      if(want||arriving||cover||heldSay.length)d=140;
      if(want&&running&&!transit&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){
        if(zoneOf(player.x)!=='island'){want=false;arriving=true;}/* another part (new game, a link) already moved Kip */
        else if(!overlay&&!dlgOpen()){tReady=tReady||now;tBlock=0;
          if(dest==='fern'&&!fernOk()){if(!signedIn()||now-tReady>6000){dest='fre';if(cover){const l=cover.firstChild;cover.style.backgroundImage='url('+PIC.fre[0]+')';if(l)l.textContent=PIC.fre[1]+'…';}}}/* sign-in not back yet: wait a little, then the station */
          else if(viaHome&&dest!=='fre'&&dest!=='fern'&&!homeOk(dest)&&!(dest==='island')){dest='fre';if(cover){const l=cover.firstChild;cover.style.backgroundImage='url('+PIC.fre[0]+')';if(l)l.textContent=PIC.fre[1]+'…';}}/* start point locked now */
          else if(viaHome&&dest==='island'){want=false;settled=true;RAIL2.went=1;setTimeout(()=>coverOff(),320);}/* start point = Rottnest: Kip is already there */
          else if(viaHome&&dest!=='fre'&&dest!=='fern'){want=false;arriving=true;RAIL2.went=1;try{__POSTIE.go(dest,true);}catch(e){dest='fre';RAIL2.enter('fre');}}
          else{want=false;arriving=true;RAIL2.went=1;
            if(dest==='fern'){try{tripEnsure('fern');const a=TRIPS.fern.K.arrive;EDGES.hop(a[0],a[1],null,'fern');}catch(e){dest='fre';RAIL2.enter('fre');}}
            else if(dest!=='fre'){try{goTo(dest);}catch(e){dest='fre';RAIL2.enter('fre');}}
            else RAIL2.enter('fre');}}
        else{tBlock=tBlock||now;if(now-tBlock>2500)coverOff();}/* a card or talk box needs the player first: show the game */
      }
      if(arriving&&!transit&&zoneOf(player.x)!=='island'){arriving=false;settled=true;setTimeout(()=>coverOff(),320);}
      if(heldSay.length&&!want&&!arriving&&!transit&&!overlay&&!dlgOpen()){d=140;const h=heldSay.shift();say(h[0],h[1]);}
      if(t0&&now-t0>60000){if(cover)coverOff();if(!want){settled=true;arriving=false;}}
    }catch(e){}setTimeout(go,d);})();}catch(e){console.warn('rail2 start',e);}})();
  (function go(){if(!RAIL2.lab)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&typeof player!=='undefined'&&!RAIL2.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){RAIL2.went=1;RAIL2.enter('fre');return;}}catch(e){}setTimeout(go,800);})();
}catch(e){console.error('rail2',e);}})();
