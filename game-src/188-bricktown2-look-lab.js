// ---------- Brick Town, detailed (Look Lab ?brick2, Paul 12 Dec 2026: "เริ่ม Mine Kit Engine กับ Brick Town เวอร์ชันละเอียดเลย") ----------
// The same town, rebuilt with the engines like the camp and Rottnest: the Terrain Engine's ground in outback reds (dry olive grass
// in patches, wind-rippled red sand, rock on the slopes, close-up grit), the Road Engine's main street with kerbs and footpaths and
// a gravel haul road out to the pit, the Building Kit's heritage shops with tin verandahs, the hotel and cottages, the Props Engine's
// lamps, benches and fences, the Foliage and Tree Engines' gums, wattles and saltbush, the Life Engine's townsfolk and kangaroos, and
// the new Mine Kit Engine (lib/engines/minekit, part 188-engine-minekit.js): the terraced open pit with its spiral haul road and
// trucks, waste heaps raised into the ground, headframe, chimney, water tower, processing plant, brick kilns and brick stacks.
// Part 188-bricktown builds this instead of the first version when the page has ?brick2 (and drops Kip there). Players keep v1.
var BRICKRAIL_LIVE=true;
/* Gold-rush main street (Paul, 13 Dec 2026, Look Lab ?goldst, remembered on the device as qc-goldst until ?nogoldst): Building Kit goldfields /
   goldhotel / goldhall from Paul's reference photos. Off for players until he approves (GOLDST_LIVE). The overlap fixes (station lane, station,
   cottages, the shop that stood on the town hall's front) are live for both looks. */
var GOLDST_LIVE=true;/* live (Paul, 13 Dec 2026: 'ขึ้นเกมได้: goldst'); ?nogoldst = the old look */
const GOLDST=(()=>{try{const q=location.search+location.hash;if(/[?&#]nogoldst\b/.test(q)){localStorage.removeItem('qc-goldst');return false;}if(/[?&#]goldst\b/.test(q)){localStorage.setItem('qc-goldst','1');return true;}return GOLDST_LIVE||localStorage.getItem('qc-goldst')==='1';}catch(e){return GOLDST_LIVE;}})();/* Brick Town railway behind the station: live (Paul, 13 Dec 2026 'ทำข้อ 2 ทำเสร็จขึ้นเกมได้'); ?nobrickrail = off */
window.BRICK2_BUILD=function(G,K,C){const CX=C.CX,CZ=C.CZ,G0={gammaOut:true};
  const R0=new THREE.Group();R0.name='brickTown2';R0.position.set(CX,0,CZ);G.add(R0);G.__pxSkip=1;
  let seed=23;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  // ---- the land: gentle swells, the lookout hill, then the Mine Kit digs the pit and raises the heaps ----
  const swell=(x,z)=>(Math.sin(x*.07+z*.05)*.5+Math.sin(x*.19-z*.13)*.25)*.45+2.6*Math.exp(-((x+56)*(x+56)/90+(z-33)*(z-33)/60));
  let HFN=swell;const MK=MINEKIT_ENGINE.create(Object.assign({heightAt:(x,z)=>HFN(x,z)},G0));R0.add(MK.root);
  const PIT=MK.pit(22,4,{r:17,benches:7,dh:1.2});
  MK.heap(47,-14,{r:10,h:4.2});MK.heap(57,10,{r:8,h:3.4,ry:.6});MK.heap(32,-27,{r:7,h:3});
  const g1=(x,z)=>MK.groundAt(x,z,swell(x,z));
  // ---- roads first (the ground is fitted to their beds) ----
  const RG=new THREE.Group();R0.add(RG);const N=RoadEngine.create(Object.assign({scene:RG,heightAt:g1,smooth:true,maxGrade:.06},G0));
  const MAIN=[[-58,6],[-24,6],[4,6]],CROSS=[[-24,-30],[-24,6],[-24,30],[-24,47]]/* runs south to the map's edge, where the Old Diggings gate is (Paul, 13 Dec 2026) */,HAUL=[[4,6],[16,24],[40,22],[PIT.mouth[0]-CX*0+0,PIT.mouth[1]]];
  N.road(MAIN,{type:'street',footpath:true});N.road(CROSS,{type:'street',footpath:true});N.road([[4,6],[14,22],[34,24],[44,10],[PIT.mouth[0],PIT.mouth[1]]],{type:'lane',color:'#b88a5e'});
  N.road([[-24,-21],[-38,-21]],{type:'lane',color:'#b88a5e'});/* the station forecourt lane, clear of the station verandah (Paul, 13 Dec 2026: 'ตึกไม่ให้ขวางถนน') */
  N.build();try{N.setLayer&&N.setLayer('parking',false);}catch(e){}/* no kerbside parking-bay lines in Brick Town (Paul, 13 Dec 2026: 'ลบเส้นที่เป็นช่องจอดถนน kerbside ออก') */const g2=(x,z)=>N.groundAt?N.groundAt(x,z,g1(x,z)):g1(x,z);
  /* road works at Brick Town's unfinished road ends only (Paul, 13 Dec 2026: 'ขึ้นเกมได้: roadworks เฉพาะ brick town map'); the haul lane into the pit is a real end */
  try{if(N.roadWorks&&!/[?&#]noroadworks\b/.test(location.search+location.hash)){N.roadWorks({endOk:(x,z)=>Math.hypot(x-PIT.mouth[0],z-PIT.mouth[1])<6||z>40});setTimeout(()=>{try{N.fixMirror&&N.fixMirror();}catch(e){}},2000);}}catch(e){console.warn('brick2 roadworks',e);}
  // ---- ground ----
  const T=TerrainEngine.create(Object.assign({size:[134,100],center:[0,0],res:.5,heightAt:g2,seaLevel:-40,noBeach:true,detail:true,
    sandAt:(x,z)=>{const n=Math.sin(x*.11+z*.07)*.5+Math.sin(x*.23-z*.19)*.3+Math.sin(x*.05+z*.13)*.4;return Math.max(0,Math.min(1,.8+n*.5));},
    palette:{g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',sandW:'#b8643c',sand:'#c86a3e',sandB:'#b85a32',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'},
    paths:[{pts:[[-30,-24],[-30,-12]],w:2,kind:'gravel'},{pts:[[-6,10],[-6,22]],w:2.4,kind:'gravel'}]},G0));
  R0.add(T.mesh);T.mesh.receiveShadow=true;try{T.setLayer&&T.setLayer('pebbles',false);}catch(e){}
  // ---- buildings: the main street, the town hall with its clock tower, the corner hotel, the station, cottages ----
  const BG=new THREE.Group();R0.add(BG);const BK=BuildingKit.create(Object.assign({scene:BG,heightAt:g2},G0));const solidsB=[];
  const SHOPS=[],BODY=[];/* every building with a sign: its shop front (part 188-brickquests sells things there) */
  const bld=(o)=>{let g=null;try{g=BK.build(o);}catch(e){console.warn('brick2 bld',e);}if(g){solidsB.push(g);BODY.push(o);if(o.sign)SHOPS.push({sign:o.sign,x:o.x,z:o.z,rot:o.rot||0,d:o.d||5});}return g;};
  const WALL=['#e9c99a','#d98f6a','#f0dfc0','#c96b4c','#e6b98a','#f3e6cf','#d7a06f'],AW=['#b34a32','#3e7d5c','#2f6f9a','#e8a33a'];
  const SIGNS=['GENERAL STORE','RED DIRT CAFE','HARDWARE','BAKERY','MINERS ARMS','PICK & SHOVEL','POST OFFICE','DRAPERY','CHEMIST','NEWSAGENT'];let si=0;
  if(GOLDST){
  /* Goldfields main street (Paul, 13 Dec 2026: his photos of an old WA gold-rush main street, 'ปรับ architecture ตึกเป็นตามรูป reference'):
     Building Kit 'goldfields' shops with double verandahs over the footpath, the corner hotel with a domed tower, the town hall with a clock
     tower. Every front stands back so its verandah posts sit on the footpath, never on the road (the street is 3 m of road + 1.3 m footpaths),
     and nothing overlaps (checked by tools/qa-brick-layout.mjs). */
  const VR=['#b34a32','#2f6a4a','#2f5a8a','#7a8088'],PED=['curve','tri','curve','flat'];
  /* the far row (z -0.4, facing the camera) is two storeys; the near row (z 12.4, between the camera and the street) stays one storey so the
     game camera still sees Kip and the street over it (lesson: tall things on the camera side hide Kip) */
  for(let i=0;i<9;i++){const x=-52+i*5.2;if(Math.abs(x+24)<4.8)continue;
    if(i!==4&&i<7)bld({x,z:-.4,rot:0,w:4.8,d:5,floors:i%4===2?1:2,style:'goldfields',wall:WALL[i%7],brick:i%3===2,ped:PED[i%4],vroof:VR[i%4],post:i%2?'#2f4a3a':'#f3e8cf',lace:i%2?'#2f4a3a':'#f3e8cf',sign:SIGNS[si++%SIGNS.length]});/* i 4: the town hall's square; i 7-8: the hotel */
    bld({x,z:12.4,rot:Math.PI,w:4.8,d:5,floors:1,fh:2.8,parapetH:.75,style:'goldfields',wall:WALL[(i+3)%7],brick:i%3===1,ped:'flat',vroof:VR[(i+2)%4],post:i%2?'#f3e8cf':'#2f4a3a',lace:i%2?'#f3e8cf':'#2f4a3a',sign:SIGNS[si++%SIGNS.length]});}
  bld({x:-15.5,z:-1.15,rot:0,w:9,d:6.5,floors:2,style:'goldhotel',cornerSide:'l',wall:'#c96b4c',sign:'COMMERCIAL HOTEL'});/* on the far corner of the crossroads, its verandahs round the corner onto the cross street */
  }else{
  for(let i=0;i<9;i++){const x=-52+i*5.2;if(Math.abs(x+24)<4)continue;
    if(i!==4)bld({x,z:0,rot:0,w:4.6,d:5,floors:1+(i%3===1?1:0),style:i%2?'shop':'heritage',wall:WALL[i%7],roof:'flat',verandah:true,awning:AW[i%4],sign:SIGNS[si++%SIGNS.length]});
    if(x>-40&&x<-26)continue;/* the hotel's corner */bld({x,z:12,rot:Math.PI,w:4.6,d:5,floors:1,style:i%2?'heritage':'shop',wall:WALL[(i+3)%7],roof:'flat',verandah:true,awning:AW[(i+1)%4],sign:SIGNS[si++%SIGNS.length]});}
  bld({x:-31,z:12.6,rot:Math.PI,w:8,d:6,floors:2,style:'pub',wall:'#e3c08c',roof:'hip',roofColor:'#b34a32',verandah:true,sign:'COMMERCIAL HOTEL'});
  }
  // town hall: Building Kit body + a clock tower made here
  if(GOLDST)bld({x:-30.4,z:-.9,rot:0,w:6.2,d:6,floors:2,style:'goldhall',sign:'TOWN HALL'});/* on the crossroads corner, in line with the shop fronts (Paul, 13 Dec 2026: 'ตึกtownhall นี้มาอยู่หัวมุมถนน') */
  else  {const hx=-24-7.2,hz=-6.2;bld({x:hx,z:hz,rot:0,w:7,d:6,floors:2,style:'heritage',wall:'#e8cf8e',roof:'hip',roofColor:'#c9573c',sign:'TOWN HALL'});
   const tw=new THREE.Group();tw.position.set(hx,g2(hx,hz-1),hz-1);R0.add(tw);const M=c=>new THREE.MeshLambertMaterial({color:c});
   const tb=new THREE.Mesh(new THREE.BoxGeometry(2.1,4.4,2.1),M('#edd69a'));tb.position.y=6.4+2.2;tw.add(tb);
   const cf=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.08,24),M('#fffaf0'));cf.rotation.x=Math.PI/2;cf.position.set(0,9.6,1.08);tw.add(cf);
   [[0,.5],[.35,0]].forEach(([a,b])=>{const h=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.04),M('#2a2a2a'));h.position.set(a*.3,9.6+b*.3,1.14);h.rotation.z=a?-.9:0;tw.add(h);});
   const sp=new THREE.Mesh(new THREE.ConeGeometry(1.55,1.8,4),M('#c9573c'));sp.rotation.y=Math.PI/4;sp.position.y=11.7;tw.add(sp);tw.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});}
  if(!(window.__BRKST&&window.__BRKST.on))bld({x:-31,z:-27.4,rot:0,w:8,d:4,floors:1,style:'heritage',wall:'#e8cf9a',roof:'gable',roofColor:'#b34a32',verandah:true,sign:'BRICK TOWN STATION'});/* ?brickstation: no station building, ticket gates instead (Paul, 19 Dec 2026) */
  const HOUSE=['cottage','house','cottage','bungalow'];let hk=0;
  for(const [z0,rot] of [[-14,0],[24,Math.PI]])for(let x=-54;x<=-4;x+=6.4){if(Math.abs(x+24)<5.5||(z0<0&&(Math.hypot(x+40,z0+18)<7.5||Math.hypot(x+12,z0+20)<5||Math.hypot(x+6,z0+15)<5)))continue;if(z0>0&&x>-12)continue;
    bld({x:x+(rnd()-.5),z:z0+(rnd()-.5)*1.5,rot,w:5,d:5,floors:1,style:HOUSE[hk++%4],wall:['#f1e7d2','#e3c9a6','#d9b48c','#efe3c4'][hk%4],roof:'gable',roofColor:['#a7aeb3','#b34a32','#8f969b'][hk%3],verandah:hk%2===0});}
  // ---- the mine and the brickworks (Mine Kit), standing on the finished ground ----
  HFN=g2;
  MK.headframe(-40,-18,{h:9,ry:.2});MK.chimney(-12,-20,{h:12});MK.waterTower(-6,-14);MK.plant(46,26,{ry:Math.PI});MK.fuel(44,-2);MK.office(28,30,{n:2});
  MK.kiln(-11,27);MK.kiln(-6.4,27);MK.kiln(-1.8,27);MK.bricks(-11,32,{cols:4,rows:2});MK.bricks(-2,32,{cols:3,rows:2});
  const TR=MK.trucks(PIT,4);MK.dust(22,4,{y:PIT.y0-5});
  // ---- street furniture ----
  const PG=new THREE.Group();R0.add(PG);const P=PropsEngine.create(Object.assign({scene:PG,heightAt:g2},G0));
  [()=>P.along('lamp',[[-56,3.1],[0,3.1]],8),()=>P.along('lamp',[[-56,8.9],[0,8.9]],8),()=>P.add('bench',-20,3.3,{rot:0}),()=>P.add('bench',-14,8.7,{rot:Math.PI}),()=>P.add('bin',-17,3.3),
   ()=>P.add('sign',-6,9.4,{text:['BRICK TOWN','POP. 412']}),()=>P.add('fence',0,0,{lines:[[38,-10],[44,-2],[44,12],[38,20]]}),()=>P.add('busstop',-36,3.3,{rot:0}),()=>P.add('picnic',-48,22),
   ()=>P.add('crate',40,-4),()=>P.add('crate',41,-3.4),()=>P.add('bin',-40,8.9)].forEach(f=>{try{f();}catch(e){}});
  // ---- bush: gums, wattles and saltbush, dry tufts (Foliage + Tree Engines) ----
  const FG=new THREE.Group();R0.add(FG);
  const nearRoad=(x,z)=>{const segD=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);};
    for(const L of [MAIN,CROSS])for(let i=1;i<L.length;i++)if(segD(L[i-1],L[i])<5.5)return true;return false;};
  /* building footprints in town-local units (from each building's own place and size: the old world-box version measured them before the town sat in its place, missed every building and let Kip walk through them; Paul 12 Dec 2026 'แก้ให้เดินทะลุสิ่งปลูกสร้างไม่ได้') */
  const BB=new THREE.Box3();const foot=[];BODY.forEach(o=>{const q=Math.abs(Math.sin(o.rot||0))>.5,hw=(q?o.d:o.w)/2+.25,hd=(q?o.w:o.d)/2+.25;foot.push([o.x-hw,o.z-hd,o.x+hw,o.z+hd]);});/* the walls only: verandahs over the footpath stay walkable */
  if(!GOLDST)foot.push([-24-7.2-1.35,-6.2-1-1.35,-24-7.2+1.35,-6.2-1+1.35]);/* the old hall's clock tower */
  const inFoot=(x,z,m)=>foot.some(f=>x>f[0]-(m||0)&&x<f[2]+(m||0)&&z>f[1]-(m||0)&&z<f[3]+(m||0));
  /* the railway behind the station (Paul, 13 Dec 2026, Look Lab ?brickrail): a track right across the map at z -36, a low platform behind the
     station; a red train comes in from the left (west), stops at the platform and runs out to the right (east) to the map's edge */
  const RAILON=((typeof BRICKRAIL_LIVE!=='undefined'&&BRICKRAIL_LIVE)||/[?&#]brickrail\b/.test(location.search+location.hash))&&!/[?&#]nobrickrail\b/.test(location.search+location.hash),RZ=-36,RY=.2,PL={x1:-40,x2:-20,z1:-34.9,z2:-29.5,top:.45};
  const railBand=(x,z)=>RAILON&&z>-39&&z<PL.z2+.3&&(z<-33.6||(x>PL.x1-1&&x<PL.x2+1));
  const busy=(x,z)=>railBand(x,z)||MK.inPit(x,z)||nearRoad(x,z)||inFoot(x,z,1)||MK.solids.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+1.2);
  const F=FoliageEngine.create(Object.assign({treeEngine:typeof TreeEngine!=='undefined'?TreeEngine:null,scene:FG,bounds:[-62,-46,62,46],heightAt:g2,
    kindAt:(x,z)=>busy(x,z)?'none':'grass',keepOut:(x,z)=>busy(x,z),density:{tuft:.55,flower:.04,bush:.035,tree:0},treeKinds:['gum','saltbush','wattle'],radius:46},G0));/* treeKinds: the engine's odd chunk tree was a pine or pepper (the stray conifers) */
  try{['flowers','wildflowers','reeds','litter','fallingleaves'].forEach(n=>F.setLayer&&F.setLayer(n,false));}catch(e){}
  for(let i=0;i<120;i++){const x=-60+rnd()*120,z=-44+rnd()*88;if(busy(x,z))continue;const k=rnd();try{F.addTree(x,z,{kind:k<.6?'gum':k<.88?'saltbush':'wattle',size:.6+rnd()*.5});}catch(e){}}
  // ---- life: townsfolk on the footpaths, kangaroos in the bush ----
  let L=null;try{const LG=new THREE.Group();R0.add(LG);L=LifeEngine.create(Object.assign({scene:LG,heightAt:g2,kindAt:(x,z)=>busy(x,z)?'path':'grass',water:()=>false,bounds:[-60,-44,60,44],
      paths:[[[-56,3],[0,3]],[[-56,9],[0,9]],[[-27,-28],[-27,42]],[[-21,-28],[-21,42]]],hivis:true},G0));L.spawn('walker',10);L.spawn('kangaroo',6);L.spawn('butterfly',3);}catch(e){console.warn('brick2 life',e);L=null;}
  // ---- the railway (Look Lab ?brickrail) ----
  let RAIL=null;if(RAILON&&typeof STATIONKIT_ENGINE!=='undefined')try{const SK=STATIONKIT_ENGINE.create(Object.assign({heightAt:g2},G0));R0.add(SK.root);
    const RG2=new THREE.Group();R0.add(RG2);const bm=new THREE.MeshLambertMaterial({color:0xa85a34});
    {const sh=new THREE.Shape();sh.moveTo(-2.6,-1.2);sh.lineTo(2.6,-1.2);sh.lineTo(1.9,-.28);sh.lineTo(-1.9,-.28);sh.lineTo(-2.6,-1.2);const g=new THREE.ExtrudeGeometry(sh,{depth:140,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-70,0,0);
      const m=new THREE.Mesh(g,bm);m.position.set(0,RY,RZ);m.receiveShadow=true;RG2.add(m);}/* a red-earth bank under the ballast where the ground dips */
    const tr=SK.track(-70,70,RZ,{y:RY});
    const pf=SK.platform(PL.x1,PL.x2,PL.z1,PL.z2,{h:.75,top:PL.top,faces:[-1]});
    try{SK.nameboard(-30,PL.z2-1.3,'BRICK TOWN',{y:PL.top});}catch(e){}
    [-36,-24].forEach(x=>{try{SK.bench(x,PL.z2-1.6,{y:PL.top,ry:Math.PI});}catch(e){}});[-38.5,-21.5].forEach(x=>{try{SK.lamp(x,PL.z2-.7,{style:'heritage',y:PL.top});}catch(e){}});
    try{SK.signal(-46,RZ+2.2);}catch(e){}try{SK.signal(-14,RZ-2.2);}catch(e){}
    const VG=new THREE.Group();R0.add(VG);const V=VehicleEngine.create(Object.assign({scene:VG,heightAt:()=>tr.y},G0));
    const v=V.add('suburban',0,RZ,{cars:2,color:'#c8402e',accent:'#f2d27a',accent2:'#5a2614'});const lens=v.cars.map(C=>C.userData.L||4.6),len=lens.reduce((a,b)=>a+b,0)+(lens.length-1)*.25;
    const place=(x,d)=>{d=d||1;let off=-len/2;v.cars.forEach((C,i)=>{const L0=lens[i],cx=x-d*(off+L0/2);C.position.set(cx,tr.y,RZ);C.rotation.y=d>0?0:Math.PI;C.visible=true;off+=L0+.25;});};
    /* the Brick Town line runs through (Paul, 13 Dec 2026, option 2): west is Fremantle, east is Brick Outpost. 120 s round on one clock:
       a train from Fremantle comes in from the left (9 s, slowing), stands at the platform (14 s) and runs out to the right towards
       Brick Outpost (11 s); half a round later one comes back from the Outpost: in from the right, stands, out to the left */
    const CYC=120,TIN=9,DW=14,TOUT=11,STOP=-30,X0=-84,X1=86;
    const run=(q,d)=>{const xa=d>0?X0:X1,xb=d>0?X1:X0;if(q<TIN){const u=q/TIN;return{x:STOP-(STOP-xa)*(1-u)*(1-u),ph:'in',d};}if(q<TIN+DW)return{x:STOP,ph:'dwell',q:q-TIN,d};
      if(q<TIN+DW+TOUT){const u=(q-TIN-DW)/TOUT;return{x:STOP+(xb-STOP)*u*u,ph:'out',d};}return null;};
    const at=t=>{const q=((t%CYC)+CYC)%CYC;return q<CYC/2?run(q,1):run(q-CYC/2,-1);};
    RAIL={SK,V,v,place,at,tr,CYC};}catch(e){console.warn('brick rail',e);RAIL=null;}
  // ---- mist round the map, like the camp ----
  {const H0=-20,H1=140,mk=(w)=>{const g=new THREE.PlaneGeometry(w,H1-H0,1,8);const c=[],Pp=g.attributes.position;for(let i=0;i<Pp.count;i++){const t=(Pp.getY(i)+(H1-H0)/2)/(H1-H0);const v=new THREE.Color(0xd9c2a8).lerp(new THREE.Color(0xf4ece2),Math.min(1,t*1.6));c.push(v.r,v.g,v.b);}
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.FrontSide}));};
    const HX=63.5,HZ=46.5,mist=new THREE.Group();G.add(mist);[[0,-1,HX*2],[0,1,HX*2],[1,0,HZ*2],[-1,0,HZ*2]].forEach(([dx,dz,w])=>{const m=mk(w+2);m.position.set(CX+dx*HX,(H0+H1)/2,CZ+dz*HZ);m.rotation.y=dx?(dx>0?-Math.PI/2:Math.PI/2):(dz>0?Math.PI:0);mist.add(m);});}
  R0.traverse(o=>{o.__pxSkip=1;});G.traverse(o=>{o.__pxSkip=1;});
  // ---- Kip: ground, walls ----
  K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(RAIL&&lx>PL.x1&&lx<PL.x2&&lz>PL.z1+.5&&lz<PL.z2)return PL.top;const gy=g2(lx,lz),sy=N.surfaceAt?N.surfaceAt(lx,lz):null;return sy!=null&&sy>gy?sy:gy;/* Kip stands on the road surface, not the ground fitted .03-.065 under it (Paul, 14 Dec 2026: 'kip จมถนน') */};
  K.walk=(x,z)=>{const lx=x-CX,lz=z-CZ;if(Math.abs(lx)>61||Math.abs(lz)>44)return false;if(MK.inPit(lx,lz))return false;if(inFoot(lx,lz,-.1))return false;if(RAIL&&lz<PL.z1+.6&&lz>-39)return false;
    for(const s of MK.solids)if(Math.hypot(lx-s[0],lz-s[1])<s[2])return false;return true;};
  K.arrive=[C.STX,C.STZ+1.5];SAFE_SPOTS.brk=[K.arrive];
  let tt=0;K.tick=(dt)=>{dt=Math.min(.05,dt||.016);tt+=dt;const nt=typeof NIGHT!=='undefined'?NIGHT:0;MK.tick(dt,nt);try{T.update(tt);}catch(e){}try{N.update&&N.update(tt,dt);}catch(e){}try{P.night=nt;P.update(tt);}catch(e){}
    try{F.update(tt,player.x-CX,player.z-CZ,{push:[player.x-CX,player.z-CZ]});}catch(e){}if(L)try{L.update(tt,dt,{night:nt});}catch(e){}
    if(RAIL)try{const r=RAIL.at(performance.now()/1000+(window.__BRK_TOFF||0));if(r)RAIL.place(r.x,r.d);else RAIL.v.cars.forEach(C=>C.visible=false);RAIL.SK.tick(dt,nt);RAIL.V.night=nt;RAIL.V.update(tt,dt);}catch(e){}};
  const W=(lx,lz)=>[CX+lx,CZ+lz];
  K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
    {const [x,z]=W(PIT.x-PIT.r-2.4,PIT.z);TT.push({x,z,r:2.4,label:'Open-pit lookout',act:()=>toast('⛏️ The open pit: yellow trucks crawl up the spiral road with clay and stone for the brickworks.',3.4)});}
    {const [x,z]=W(-6.4,23.6);TT.push({x,z,r:2.6,label:'Brickworks',act:()=>toast('🧱 Brickworks: fresh red bricks, fired in the domed kilns and sent to build Rottnest.',3.4)});}
    {const [x,z]=W(-31.2,-2.6);TT.push({x,z,r:2.2,label:'Town hall',act:()=>toast('🕰️ Brick Town hall. The clock is always five minutes fast, the locals say.',3)});}};
  window.__BRICK2={RAIL,MK,N,T,BK,P,F,L,PIT,TR,R0,K,CX,CZ,busy,h:g2,SHOPS,foot,inFoot,BODY,ROADS:{street:[MAIN,CROSS],lane:[[[-24,-21],[-38,-21]],[[4,6],[14,22],[34,24],[44,10],[PIT.mouth[0],PIT.mouth[1]]]]}};console.log('BRICK2 built');};
