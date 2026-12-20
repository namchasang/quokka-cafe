// ---------- Timber Town (Paul, 13 Dec 2026, Look Lab ?timber; brief: claude/quokka-cafe-timber-town.md) ----------
// A mountain timber village inspired by Conques (France, Paul's reference photos): houses climbing a hillside in terraces, stone ground
// floors, jettied half-timbered upper floors, steep grey lauze roofs, round corner turrets, and Woodwork Hall like an abbey with two
// spires over the square. Built with the Timber Kit Engine (modular houses, lib/engines/timberkit) plus Terrain, Foliage/Tree (fir),
// Water Sea (lake, gorge river), Wharf (lake jetty), Props/Life (walkers, deer, birds).
// The way in (Paul: walk north from Serpentine, cross a wide valley bridge, come to the lower map first, then walk north to the town):
//   Serpentine Falls -> (n) Jarrah Forest (sjar, part 188-edgemaps2) -> (n) tgorge 'Timber Road · Valley Bridge' (a long timber bridge on
//   stone piers over a deep gorge) -> (n) tlow 'Timber Town · Mill Lake' (clear lake, Wharf Engine jetty, rowboats and a raft, sawmill with
//   a water wheel, log yard, log cabins, arched bridge over the mill stream) -> (n) timber 'Timber Town' (the village).
// Strips: tgorge x 5550, tlow 5710, timber 5870 (Park Entrance srps took 5390) (EDGEMAP, ±50). Each map: mist walls on the sides away from the camera that fade out up
// high (no wall on the camera side), a dense fir wall past the edge (Foliage Engine 'firwall', instanced), far mountains behind (fog-free).
// Furniture quests (the heart of the map): five side quests, one Deco Kit piece each (ttchest, tttable, ttrocker, ttdresser, ttbed:
// S.cafeOwn + S.cafeInv, so the Quokka Shed shows them unlocked). Work: chop logs at marked firs (Mill Lake, each fir once a real day),
// saw logs into planks at the sawmill, plane/bend/carve/build at Woodwork Hall: tap-in-time mini-games. Woodwork Hall order board: one
// order a real day (RDAY). Main story line 'tmade' (one chapter) stays in STORY_CLOSED until Paul opens the map.
// Look Lab: TIMBER_LIVE=false; ?timber (part 188-timber-flag) turns on the edge maps and drops Kip here; window.__TIMBER for QA.
var TIMBER_LIVE=!/[?&#]notimbertown\b/.test(location.search+location.hash);/* live (Paul, 13 Dec 2026: 'เอา map timbertown เข้าเกมส์ได้'); ?notimbertown = off */
const TIMBER={live:TIMBER_LIVE,on:false,maps:{},NPC:{}};window.__TIMBER=TIMBER;
/* Timber Town look 2 (Paul, 13 Dec 2026: 'พัฒนาภูมิทัศน์ และปรับปรุงผิวอาคารให้สมจริงเหมือนในภาพ', his painting): Look Lab ?ttlook2 (remembered as qc-ttlook2, ?nottlook2 clears).
   Mixed roofs (clay tile, slate, shingle), cream half-timber with dark beams, a pale stone hall with a clock, four market stalls, a welcome gate,
   split-rail fences, log piles and a log cart, broadleaf trees among the firs, a flowery meadow. */
var TTLOOK2_LIVE=!/[?&#]nottlook2\b/.test(location.search+location.hash);/* live (Paul, 13 Dec 2026: 'ลำธารสร้างเสร็จแล้วขึ้นเกมได้: ttlook2') */
const TTLOOK2=(()=>{const q=location.search+location.hash;try{if(/[?&#]nottlook2\b/.test(q))localStorage.removeItem('qc-ttlook2');else if(/[?&#]ttlook2\b/.test(q))localStorage.setItem('qc-ttlook2','1');return TTLOOK2_LIVE||localStorage.getItem('qc-ttlook2')==='1';}catch(e){return TTLOOK2_LIVE||/[?&#]ttlook2\b/.test(q);}})();TIMBER.look2=TTLOOK2;
/* Timber Town furniture is also sold in the Deco Shop (Paul, 13 Dec 2026), so the shed's locked cards say where to get it, lab on or off */
setInterval(()=>{try{document.querySelectorAll('.it.lock small').forEach(e=>{if(/Made in Timber Town/.test(e.textContent))e.textContent='Deco Shop · or make it in Timber Town';});}catch(e){}},700);
TIMBER.on=(TIMBER_LIVE||/[?&#](timber|edges)\b/.test(location.search+location.hash))&&typeof EDGES!=='undefined'&&EDGES.on&&typeof EDGEMAP!=='undefined'&&!!EDGEMAP.make&&typeof TIMBERKIT!=='undefined';
try{if(!TIMBER_LIVE)STORY_CLOSED.push('tmade');}catch(e){}/* story line id 'tmade', not 'timber': the area-story ticker (part 060) plays the intro of a line whose id equals the zone Kip is in */
if(TIMBER.on)(()=>{try{
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const gq=()=>{const q=String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();return q.startsWith('l')?0:q.startsWith('m')?1:2;};
  const nt=()=>typeof NIGHT!=='undefined'?NIGHT:0;
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const TT=()=>{S.tt=S.tt||{logs:0,planks:0,chop:{},met:{},done:{},q:{}};const t=S.tt;t.chop=t.chop||{};t.met=t.met||{};t.done=t.done||{};t.q=t.q||{};return t;};
  const pay=(n,why)=>{S.coins=(S.coins||0)+n;try{save();}catch(e){}toast('+'+n+' coins · '+why,2.6);};
  const rnd=(seed)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
  const segD=(x,z,P)=>{let b=1e9;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz||1)));b=Math.min(b,Math.hypot(x-ax-vx*t,z-az-vz*t));}return b;};
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const GREEN={g0:'#4c6a36',g1:'#58763e',g2:'#648246',g3:'#728e4e',g4:'#7e9856',dry:'#8e8e5e',dirt:'#6a4c34',rock:'#8c857a',path:'#b49a72',pathE:'#9a805a',gravel:'#aaa08c',sandW:'#9a8a6a',sand:'#b8a682',sandB:'#a8946e'};
  const reg=(m)=>{try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'free',status:TIMBER.live?'live':'lab',lab:'?timber',soon:m.name.en+' opens soon',unlock:'always',region:'hills',gates:[],
    engines:['islandmap','terrain','foliage','trees','life','sea','timberkit','props']},m));}catch(e){}};

  /* ---------- scenery shared by the three maps: fading mist (no wall on the camera side), fir wall past the edge, far mountains ---------- */
  const mistTex=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,256,0,0);
    gr.addColorStop(0,'#fff');gr.addColorStop(.42,'#fff');gr.addColorStop(.62,'#888');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,4,256);return new THREE.CanvasTexture(c);})();
  function scenery(C,o){o=o||{};const G=C.T.G,H=C.H;
    /* fresh water: no floating kelp rafts or sea rocks from Water Life (Paul, 13 Dec 2026: 'มีแผ่นสีน้ำตาลบนน้ำ') */
    try{const wl=C.I&&C.I.E&&C.I.E.wl;if(wl&&wl.setLayer){wl.setLayer('kelp',false);wl.setLayer('searocks',false);}}catch(e){}
    /* EDGEMAP's own opaque mist walls go; ours fade out higher up so the fir wall and the mountains show over them */
    G.children.filter(c=>c.name==='mist_'+C.k).forEach(c=>c.visible=false);
    const M=new THREE.Group();M.name='tmist_'+C.k;M.__pxSkip=1;G.add(M);
    /* no white mist wall (Paul, 16 Dec 2026: 'ลบขาวๆ ออก ให้ใช้กำแพงใสที่มองไม่เห็น'): the invisible wall is K.walk's margin; ?edgemist brings the mist back */
    if(/[?&]edgemist\b/.test(location.search))[['n',0,-1],['e',1,0],['w',-1,0]].forEach(([s,dx,dz])=>{const base=(o.base&&o.base[s])||0,hh=36;const g=new THREE.PlaneGeometry((H-1)*2,hh);
      const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe9ece8,alphaMap:mistTex,transparent:true,depthWrite:false,fog:false}));m.position.set(C.CX+dx*(H-1),base+hh/2-6,C.CZ+dz*(H-1));
      m.rotation.y=dx?(dx>0?-Math.PI/2:Math.PI/2):0;m.renderOrder=3;m.__pxSkip=1;M.add(m);});
    /* far mountains: two ridges (forested hills, then rocky peaks with snow) round the north, never on the camera side */
    const r=rnd(C.CX|0),mk=(n,R0,R1,h0,h1,cBase,cTop,snow,k)=>{for(let i=0;i<n;i++){const a=-Math.PI*(.06+.88*i/(n-1))+(r()-.5)*.12,h=h0+r()*(h1-h0),rad=h*k*(1+r()*.25),R=Math.max(R0+r()*(R1-R0),64+rad)/* the cone's foot stays past the fir wall */;
      const g=new THREE.ConeGeometry(rad,h,9,4);const P=g.attributes.position,col=[];for(let k=0;k<P.count;k++){const y=P.getY(k)/h+.5;if(y<.98&&y>.02){P.setX(k,P.getX(k)*(1+(r()-.5)*.35));P.setZ(k,P.getZ(k)*(1+(r()-.5)*.35));P.setY(k,P.getY(k)+(r()-.5)*h*.06);}
        const c=new THREE.Color(cBase).lerp(new THREE.Color(cTop),Math.min(1,y*1.2));if(snow&&y>.72)c.lerp(new THREE.Color('#f4f6f8'),Math.min(1,(y-.72)*5));col.push(c.r,c.g,c.b);}
      g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));
      m.position.set(C.CX+Math.cos(a)*R,h/2-h*.22+(o.lift||0),C.CZ+Math.sin(a)*R);m.rotation.y=r()*6;m.__pxSkip=1;m.renderOrder=-2;M.add(m);}};
    mk(9,100,120,50,74,'#6a8296','#9fb0c0',true,.62);mk(11,70,84,18,30,'#36544c','#557466',false,.8);
    /* the fir wall: instanced firs (Foliage Engine 'firwall') in a band past the playable edge, three deep, skipping the camera side */
    try{const F=C.I&&C.I.E&&C.I.E.fol;if(F&&F.addTrees){const L=[],n=[160,260,360][gq()];for(let i=0;i<n;i++){const s=r()*3|0,t=r()*2-1,d=H-2.5+r()*13;let x,z;
        if(s===0){x=t*(H+6);z=-d;}else if(s===1){x=d;z=t*H;}else{x=-d;z=t*H;}if(o.gap&&o.gap(x,z))continue;L.push([x,z,.95+r()*.6]);}F.addTrees('firwall',L);}}catch(e){console.warn('firwall',e);}
    return M;}
  /* camera and fog for the timber maps (mountains far out) */
  let VS=null;const view=()=>{try{if(!VS)VS={far:camera.far,fn:scene.fog.near,ff:scene.fog.far};camera.far=Math.max(camera.far,300);camera.updateProjectionMatrix();scene.fog.near=Math.max(scene.fog.near,55);scene.fog.far=Math.max(scene.fog.far,210);}catch(e){}};
  const unview=()=>{if(!VS)return;try{camera.far=VS.far;camera.updateProjectionMatrix();scene.fog.near=VS.fn;scene.fog.far=VS.ff;}catch(e){}VS=null;};
  /* tree list helper: firs scattered on the map, kept off paths, water and places */
  const firs=(seed,n,skip,kinds)=>{const r=rnd(seed),t=[];for(let i=0;i<n;i++){const x=-46+r()*92,z=-46+r()*92;if(skip(x,z))continue;t.push({k:(kinds||['fir','fir','fir','pine'])[i%(kinds||[1,2,3,4]).length],x,z,s:.85+r()*.45});}return t;};
  /* a Timber Kit in an EDGEMAP: walkable decks/bridges and solids join the map's walk and height */
  function kitIn(R,C,extra){const KIT=TIMBERKIT.create(Object.assign({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),quality:gq(),seed:C.CX|0},extra||{}));C.KIT=KIT;return KIT;}
  function kitDone(R,C){const KIT=C.KIT;R.add(KIT.finish());KIT.solids.forEach(s=>C.solids.push(s));
    const K=C.K,w0=K.walk,h0=K.h;K.walk=(x,z)=>{const lx=x-C.CX,lz=z-C.CZ;const wy=KIT.walkAt(lx,lz);if(wy!=null||(C.W&&C.W.h(lx,lz)!=null)){if(C.W&&C.W.solids.some(s=>Math.hypot(lx-s[0],lz-s[1])<s[2]+.2))return false;return !KIT.blocked(lx,lz);}return w0(x,z);};
    K.h=(x,z)=>{const lx=x-C.CX,lz=z-C.CZ;const wy=KIT.walkAt(lx,lz);if(wy!=null)return wy;if(C.W){const y=C.W.h(lx,lz);if(y!=null)return y;}return h0(x,z);};}
  const tickKit=(C,dt)=>{if(!C.mistOff){C.mistOff=1;C.T.G.children.forEach(c=>{if(c.name==='mist_'+C.k)c.visible=false;});}
    /* mist and far mountains darken with the night */try{const n=nt(),M=C.T.G.children.find(c=>c.name==='tmist_'+C.k);if(M&&Math.abs((M.__n||0)-n)>.02){M.__n=n;M.children.forEach(m=>{const c=m.material.color;if(m.geometry.type==='PlaneGeometry')c.setRGB(.91-.72*n,.92-.7*n,.91-.64*n);else c.setScalar(1-.72*n);});}}catch(e){}
    try{C.KIT&&C.KIT.tick(dt,{dark:nt(),wind:(typeof wxC!=='undefined'&&wxC.wind)||.4});C.W&&C.W.tick(dt,{dark:nt(),wind:.4});}catch(e){}view();};

  /* ======================= 1. Timber Road · Valley Bridge (tgorge) ======================= */
  {const WL=-8,zc=lx=>-1+2.5*Math.sin(lx*.045),BR=[-17.5,15.5]/* bridge deck from z..z at x 0 */,DY=1.3;
    const yAt=(lx,lz)=>{const plat=.8+.5*Math.sin(lx*.09)*Math.cos(lz*.07)+(lz<-16?(-16-lz)*.045:0)+(Math.abs(lx)>28?(Math.abs(lx)-28)*.1:0);const d=Math.abs(lz-zc(lx));let y;
      if(d>15)y=plat;else if(d>4.5){const t=(d-4.5)/10.5;y=-7.7+(plat+7.7)*Math.pow(t,.42);}else if(d>3)y=-7.7;else y=-8-(3-d)*.5;
      if(Math.abs(lx)<3.2&&d>14)y=Math.max(y,DY-.12-Math.max(0,d-15.5)*.14-Math.max(0,Math.abs(lx)-1.6)*.4);return y;};
    const P1=[[0,46],[0,30],[0,16.5]],P2=[[0,-18.5],[-2,-30],[-1,-46]],LOOK=[-12,zc(-12)+18];
    const C=EDGEMAP.make({id:'tgorge',cx:5550,half:50,title:'Timber Road · Valley Bridge',eb:'A long timber bridge over the gorge',bg:'#4a6a3a',palette:GREEN,sea:true,WL,arrive:[0,40],run:.4,
      hm:h=>h>=0?WL+h:WL+h*.7,hAt:(lx,lz)=>yAt(lx,lz)-WL,
      paths:[{pts:P1,w:1.8},{pts:P2,w:1.8},{pts:[[0,24],[-6,26],[-12,LOOK[1]]],w:1.2}],
      trees:firs(71,[60,95,130][gq()],(x,z)=>Math.abs(z-zc(x))<17.5||segD(x,z,P1)<4||segD(x,z,P2)<4||Math.hypot(x-LOOK[0],z-LOOK[1])<5||(z>30&&Math.abs(x)<10)),
      fol:{tuft:.35,flower:.15,bush:.1,tree:0},life:{flock:3,butterfly:2,deer:2},
      walk:(lx,lz)=>{const d=Math.abs(lz-zc(lx));if(Math.abs(lx)<1.45&&lz>BR[0]-.5&&lz<BR[1]+.5)return true;if(d<15.2)return false;return true;},
      keepOut:(x,z)=>segD(x,z,P1)<2.5||segD(x,z,P2)<2.5||(Math.abs(x)<3&&Math.abs(z-zc(x))<18),
      build:(R,C)=>{C.deck(-1.45,BR[0],1.45,BR[1],DY);const K=kitIn(R,C);
        K.trestle({x:0,z1:BR[0],z2:BR[1],y:DY,w:3.2,span:6.2});
        K.signpost('TIMBER TOWN  ↑',2.6,22,-.2);K.signpost('VALLEY BRIDGE',-2.6,-22,.2);
        K.bench(LOOK[0],LOOK[1],.3);K.lantern(-1.8,BR[1]+2.2);K.lantern(1.8,BR[0]-2.2);K.fence([[-18,zc(-18)+15.6],[-7,zc(-7)+15.6]]);K.fence([[7,zc(7)+15.6],[18,zc(18)+15.6]]);
        K.logs(8,30,{n:3,rows:2,len:2.6,rot:.4});kitDone(R,C);
        scenery(C,{base:{n:3,e:1,w:1}});},
      tick:(dt,t,C)=>tickKit(C,dt),
      targets:(TT,C)=>{TT.push({x:C.CX+LOOK[0],z:LOOK[1]-1,r:1.8,label:'📷 Valley Bridge lookout',act:()=>{const t=TTT();if(!t.met.gorge){t.met.gorge=1;save();pay(rw(10),'Valley Bridge view');}
        say1('Kip',nt()>.5?'Lanterns all along the bridge, and the river talking to itself down there in the dark.':'The bridge walks right over the gorge. Somebody built that by hand, plank by plank. Timber Town must be just over the hill.');}});}});
    TIMBER.maps.tgorge=C;reg({id:'tgorge',zone:'tgorge',parent:'timber',name:{en:'Timber Road · Valley Bridge',th:'สะพานข้ามหุบเขา'}});
    EDGES.link('sjar','n','tgorge','s',{pa:[3940,-43.5],pb:[5550,44],la:'Valley Bridge',lb:'Jarrah Forest'});}

  /* ======================= 2. Timber Town · Mill Lake (tlow) ======================= */
  const LAKE={x:-24,z:4,rx:17,rz:20},STREAM=[[12,-52],[11,-34],[14.2,-20],[13,-12],[4,-6],[-8,-3]],MILL={x:10.2,z:-17};
  const CHOP=[[22,-34],[30,-22],[34,-36],[26,30],[36,18],[-34,-30]];/* marked firs to chop (Mill Lake), local */
  const JET={x:-6.4,z:8};/* lake jetty shore end */
  {const WL=-1.4;
    const lakeQ=(lx,lz)=>{const a=Math.atan2(lz-LAKE.z,lx-LAKE.x),w=1+.12*Math.sin(a*3)+.07*Math.cos(a*5);return Math.hypot((lx-LAKE.x)/LAKE.rx,(lz-LAKE.z)/LAKE.rz)/w;};
    const P1=[[0,46],[2,32],[5,18],[4,4],[3,-1.2]],P2=[[3,-10],[1,-20],[-2,-32],[-3,-46]],PJ=[[4,4],[-2,7],[JET.x,JET.z]],PM=[[1,-20],[6,-14],[MILL.x-1,-13.6]],PY=[[5,18],[16,16],[26,10]];
    const hAt=(lx,lz)=>{const q=lakeQ(lx,lz);let h=2+Math.max(0,(18-lz))*.065+.35*Math.sin(lx*.12)*Math.cos(lz*.1)+(Math.abs(lx)>34?(Math.abs(lx)-34)*.12:0);
      if(q<1)h=-.4-3.2*(1-q);else if(q<1.7)h=.05+(h-.05)*sm((q-1)/.7);
      const ds=segD(lx,lz,STREAM);if(ds<1.6)h=Math.min(h,-.9);else if(ds<3.4)h=Math.min(h,.2+(ds-1.6)/1.8*(h-.2));return h;};
    const C=EDGEMAP.make({id:'tlow',cx:5710,half:50,title:'Timber Town · Mill Lake',eb:'The sawmill, the log yard and the lake',bg:'#3e6a5a',palette:GREEN,sea:true,WL,arrive:[0,40],run:.15,
      hm:h=>h<=0?WL+h*.8:h<2?WL+.14+h/2*(-WL-.14):(h-2)*.85,hAt,
      paths:[{pts:P1,w:1.7},{pts:P2,w:1.7},{pts:PJ,w:1.3},{pts:PM,w:1.3},{pts:PY,w:1.5}],
      trees:firs(83,[55,85,120][gq()],(x,z)=>lakeQ(x,z)<1.35||segD(x,z,STREAM)<4||[P1,P2,PJ,PM,PY].some(P=>segD(x,z,P)<3.6)||Math.hypot(x-MILL.x,z-MILL.z)<9||(x>14&&x<40&&z>0&&z<24)||(z>32&&Math.abs(x)<12)||CHOP.some(c=>Math.hypot(x-c[0],z-c[1])<3)),
      fol:{tuft:.35,flower:.3,bush:.1,tree:0},life:{flock:4,butterfly:4,deer:3,walker:2},
      keepOut:(x,z)=>[P1,P2,PJ,PM,PY].some(P=>segD(x,z,P)<2.2)||Math.hypot(x-MILL.x,z-MILL.z)<6||(x>16&&x<38&&z>2&&z<22),
      build:(R,C)=>{const K=kitIn(R,C);
        K.mill({x:MILL.x,z:MILL.z,w:5,d:4.6,rot:0,name:'mill',flume:8});
        K.arch({x1:3,z1:-10,x2:3,z2:-1.2,y:C.gH(3,-1.2),h:.8,w:1.8});
        /* log yard + cabins */K.logs(22,8,{n:5,rows:3,len:3.6});K.logs(30,6,{n:4,rows:3,len:3.6,rot:.15});K.logs(26,16,{n:3,rows:2,len:3});K.cart(34,14,.5);K.crate(19.6,13);K.crate(20.4,13.6,.6);K.barrel(32,10);
        K.signpost('LOG YARD',18,18.6,0);K.signpost('MILL LAKE',-3,24,.25);K.signpost('TIMBER TOWN  ↑',5,-28,-.15);
        K.cabin({x:28,z:-8,w:5,d:4.4,rot:-.25});K.cabin({x:-14,z:30,w:5.2,d:4.4,rot:.35});K.cabin({x:36,z:-24,w:4.6,d:4.2,rot:-.1});K.cabin({x:-30,z:-26,w:5,d:4.4,rot:.2,porch:false});
        K.cabin({x:14,z:28,w:5,d:4.4,rot:-.15,name:'chipcab'});
        CHOP.forEach(([x,z])=>{/* a chopping block by each marked fir */K.logs(x+1.6,z+1.4,{n:1,rows:1,len:.9,r:.3,rot:1.2});});
        [[2,28],[4,10],[-2,7],[3,-12],[0,-24],[8,-15],[12,16]].forEach(([x,z])=>K.lantern(x+1.1,z));K.bench(-4,12,-1.2);K.raft(LAKE.x+4,LAKE.z-8,WL+.05);K.boat(-11,16,1.2,WL+.32);/* floats (Paul, 13 Dec 2026: 'เรือจมน้ำ') */
        kitDone(R,C);
        /* the lake jetty (Wharf Engine), out from the east shore */
        try{const W=C.W=WHARF_ENGINE.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),seaLevel:WL,seed:9});
          W.build({x:JET.x,z:JET.z,ang:Math.PI,len:9,width:2.2,deck:.85,beach:2.5,stop:(x,z)=>C.gH(x,z)>-.3,head:{len:4.4,width:7},pontoon:false,boats:2,gulls:0,
            style:{deck:'#b08a62',roof:'#5a6a4a',kiosk:'#8a5a3a',flag:'#4a7a5a',rail:'#8a7458'},items:{shelter:1,kiosk:0,lamps:1,flag:0,fishTable:1,crabPots:0,crates:1,lifeRing:1,lights:1}});
          R.add(W.root);W.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}catch(e){console.warn('tlow wharf',e);}
        /* morning mist on the lake: a few soft sheets that thin out by 10:00 */
        {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
          const mt=new THREE.CanvasTexture(c);C.MIST=[];const r=rnd(5);for(let i=0;i<(gq()?9:5);i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshBasicMaterial({map:mt,transparent:true,depthWrite:false,opacity:0,fog:false}));
            m.rotation.x=-Math.PI/2;m.position.set(LAKE.x+(r()-.5)*22,WL+.5+r()*.6,LAKE.z+(r()-.5)*26);m.renderOrder=5;m.userData.p=r()*6;R.add(m);C.MIST.push(m);}}
        scenery(C,{base:{n:2,e:1,w:-1}});},
      tick:(dt,t,C)=>{tickKit(C,dt);const hr=(S.time||600)/60,a=hr<5.5||hr>10.5?0:hr<7.5?(hr-5.5)/2:1-(hr-7.5)/3;(C.MIST||[]).forEach(m=>{m.material.opacity=Math.max(0,a)*.55;m.position.x+=Math.sin(t*.1+m.userData.p)*.004;});},
      targets:(TT,C)=>{const t=TTT();CHOP.forEach(([x,z],i)=>{const done=t.chop[i]===RD();TT.push({x:C.CX+x+1.6,z:z+1.4,r:1.7,label:done?'🪓 Chopped today · back tomorrow':'🪓 Chop a log',act:()=>chopAt(i)});});
        const M=C.KIT.named.mill;if(M)TT.push({x:M.saw[0]+C.CX,z:M.saw[1]+.6,r:1.8,label:'🪚 Sawmill · saw logs into planks ('+(t.logs||0)+' logs)',act:sawmill});}});
    /* chop markers: a ribbon round each fir to cut, and the firs themselves (Tree Engine) */
    TIMBER.maps.tlow=C;reg({id:'tlow',zone:'tlow',parent:'timber',name:{en:'Timber Town · Mill Lake',th:'ทะเลสาบโรงเลื่อย'}});
    C.d.trees.push(...CHOP.map(([x,z],i)=>({k:'fir',x,z,s:.95+i%3*.08})));
    EDGES.link('tgorge','n','tlow','s',{pa:[5549,-44],pb:[5710,44],la:'Timber Town',lb:'Valley Bridge'});}

  /* ======================= 3. Timber Town (timber) ======================= */
  /* the village climbs the hill away from the camera; every house sits on its own levelled terrace */
  const HOUSES=[/* x, z, w, d, floors, options */
    [-13,33,5,4.4,2,{}],[12,31,5.2,4.4,2,{turret:'l'}],[23,37,4.6,4.2,2,{upper:'plaster'}],[-24,27,4.8,4.2,2,{}],
    [-14,18,5,4.6,3,{dormers:2}],[13,17,5.6,4.8,2,{name:'bakery',balcony:1,doorX:-1.2}],[-25,12,4.6,4.2,2,{upper:'stone',roof:'hip'}],[25,13,4.8,4.4,2,{roof:'hip',hipK:.7}],[4,26,4.2,4,2,{}],
    [-18,1,6.2,5.2,3,{name:'inn',turret:'r',doorX:1.4}],[18,0,5.4,4.6,3,{dormers:2}],
    [-17,-15,5,4.4,2,{upper:'stone',roof:'hip'}],[16,-15,5,4.4,3,{}],[-23,-27,4.6,4.2,2,{}],[10,-29,5,4.4,2,{turret:'r'}],[-6,-31,4.4,4,2,{dormers:1}],[24,-27,4.6,4.2,2,{}],
    [27,-6,4.4,4.2,2,{}],[-29,-7,4.6,4.4,2,{}],[-31,22,4.4,4,2,{upper:'plaster'}],[31,24,4.6,4.2,2,{}]];
  const HALL={x:0,z:-15,w:6.8,l:15},PLAZA={x1:-10,x2:10,z1:-6.5,z2:6};
  const LANE=[[0,46],[0,36],[-6,26],[-3,14],[2,6],[0,0]],LW=[[-9,0],[-14,-6],[-19,-20],[-15,-32]],LE=[[9,0],[13,-6],[20,-20],[15,-33]],LS=[[-3,14],[-14,12],[-21,20]],LS2=[[-3,14],[8,12],[18,22]];
  const BENCH={x:7.4,z:-3.2},STEAM={x:-7.4,z:-3.2},BOARD={x:-4.4,z:-5.2};
  /* the town brook (Paul, 13 Dec 2026: 'เพิ่มลำธารไหลผ่านเมือง', look 2): down the east side from the hills to the entrance meadow, clear of the terraces */
  const BROOK=[[30,-50],[31,-38],[33,-24],[34,-12],[33.6,0],[35,8],[36,18],[35.6,28],[31,36],[27,43],[18,49]];
  {const base=(lx,lz)=>{const s=Math.max(0,Math.min(1,(42-lz)/84));return .5+10*(sm(s)*.55+s*.45)+(Math.abs(lx)>26?(Math.abs(lx)-26)*.16:0)+.3*Math.sin(lx*.13)*Math.cos(lz*.11);};
    const PADS=HOUSES.map(([x,z,w,d])=>({x,z,w:w+1.6,d:d+2.4,y:base(x,z)})).concat([{x:HALL.x,z:HALL.z,w:HALL.w+8,d:HALL.l+4,y:base(0,HALL.z)},{x:0,z:(PLAZA.z1+PLAZA.z2)/2,w:PLAZA.x2-PLAZA.x1,d:PLAZA.z2-PLAZA.z1,y:base(0,0)}]);
    const yAt=(lx,lz)=>{let y=base(lx,lz),wsum=0,acc=0;for(const p of PADS){const dx=Math.max(0,Math.abs(lx-p.x)-p.w/2),dz=Math.max(0,Math.abs(lz-p.z)-p.d/2),d=Math.hypot(dx,dz);if(d<3){const k=1-sm(d/3);acc+=p.y*k;wsum+=k;}}
      if(wsum>0){const k=Math.min(1,wsum);y=y*(1-k)+(acc/wsum)*k;}return y;};
    const ALLP=[LANE,LW,LE,LS,LS2];
    const C=EDGEMAP.make({id:'timber',cx:5870,half:50,title:'Timber Town',eb:'A timber village on the mountainside',bg:'#6a7a5a',palette:GREEN,arrive:[0,40],
      hm:h=>h,hAt:(lx,lz)=>yAt(lx,lz),
      paths:[{pts:[[-7.5,-.5],[7.5,-.5]],w:11,kind:'gravel'}/* the paved square */,{pts:LANE,w:2,kind:'gravel'},{pts:LW,w:1.6,kind:'gravel'},{pts:LE,w:1.6,kind:'gravel'},{pts:LS,w:1.4,kind:'gravel'},{pts:LS2,w:1.4,kind:'gravel'}],
      /* a thick fir forest all round the village (Paul, 13 Dec 2026: 'ต้นสนรอบเมืองให้แน่นๆ เป็นป่าเลย'): a jittered grid, closer on High,
         kept off the lanes, the house terraces, the hall and the square; the camera side (south) stays open past the lane so Kip is seen */
      trees:(()=>{const r=rnd(131),t=[],sp=[4.4,3.5,2.9][gq()],K=['fir','fir','fir','fir','pine','fir','pep'],KI=TTLOOK2?['pep','fig','fir','pep','wattle','fir']:K;
        for(let x=-48;x<=48;x+=sp)for(let z=-48;z<=46;z+=sp){const X=x+(r()-.5)*sp*.8,Z=z+(r()-.5)*sp*.8;
          if(ALLP.some(P=>segD(X,Z,P)<3.2))continue;if(TTLOOK2&&segD(X,Z,BROOK)<2.8)continue;if(PADS.some(p=>Math.abs(X-p.x)<p.w/2+2.2&&Math.abs(Z-p.z)<p.d/2+2.2))continue;
          if(Z>30&&Math.abs(X)<14)continue;if(Z>38&&Math.abs(X)<30&&r()<.6)continue;
          const edge=Math.abs(X)>33||Z<-36;if(!edge&&r()<.35)continue;t.push({k:edge?K[t.length%K.length]:KI[t.length%KI.length],x:X,z:Z,s:(edge?.95:.8)+r()*.45});}
        return t;})(),
      fol:TTLOOK2?{tuft:.35,flower:.7,bush:.12,tree:0}:{tuft:.25,flower:.35,bush:.05,tree:0},life:{walker:4,flock:3,butterfly:TTLOOK2?8:4},
      keepOut:(x,z)=>ALLP.some(P=>segD(x,z,P)<2)||(TTLOOK2&&segD(x,z,BROOK)<1.6)||PADS.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2),
      build:(R,C)=>{const K=kitIn(R,C);
        const hall=K.hall(Object.assign({x:HALL.x,z:HALL.z,w:HALL.w,l:HALL.l,h:7.4,name:'hall'},TTLOOK2?{stone:'#dccaa4',wallMat:'plaster',spireCol:'#6a7078',roofCol:'#8a929c',clock:true}:{}));
        const RM=['slate','tile','shingle','slate','tile','shingle','slate'],RC={tile:['#dcb0a4','#d0a498','#e4bcac'],slate:['#8a929c','#9aa2ac','#7e868f'],shingle:['#b89a78','#c8a888']};
        HOUSES.forEach(([x,z,w,d,fl,o],i)=>{const L2=TTLOOK2?(()=>{const m=RM[i%RM.length];return{roofMat:m,roofCol:RC[m][i%RC[m].length],beam:['#4a2e1a','#5a3a22','#3e281a'][i%3],dormers:i%2===0?Math.max(1,Math.round(w/3)):0,chimney:true};})():{};
          K.house(Object.assign({x,z,w,d,floors:fl,rot:((i*7)%5-2)*.04,dormers:i%3===0?1:0,flowers:true},o,L2));});
        /* the square: well, stalls, the woodwork bench and steam box, the order board, lanterns */
        K.well(-3,2.4);K.stall(-6,4.4,.08,{goods:['#e86a3a','#f2c230','#c84a5a','#e8d8b0']});K.stall(6,4.6,-.08,{col:'#3a7aa8',goods:['#8a5a3a','#c8a070','#6a4a30']});
        /* the bakery's stall out front */K.stall(13,21.3,0,{col:'#c84a3a',goods:['#d8a060','#e8c080','#c88a50']});
        {const y=C.gH(BENCH.x,BENCH.z);K.bench(BENCH.x,BENCH.z+1.4,Math.PI);K.logs(BENCH.x+1.6,BENCH.z,{n:2,rows:1,len:1.6,r:.18});K.crate(BENCH.x-1.6,BENCH.z+.2,.8);}
        K.barrel(STEAM.x,STEAM.z);K.barrel(STEAM.x-.7,STEAM.z+.3);K.crate(STEAM.x+1,STEAM.z,.9);
        K.signpost('ORDER BOARD',BOARD.x,BOARD.z+.4,0);if(!TTLOOK2)K.signpost('TIMBER TOWN',3.2,42,-.1);K.sign('BAKERY',13+1.3,C.gH(13,17)+2.95,17+2.42,{w:1.6,h:.4});K.sign('INN',-18-1.4,C.gH(-18,1)+3.15,1+2.62,{w:1.2,h:.4});
        [[1.6,40],[-1.6,30],[-6.2,22],[-1,12],[3.8,6],[-9,-1.5],[9,-1.5],[-14.6,-12],[14.6,-12],[-19,-24],[19,-24],[-9,13],[8,13]].forEach(([x,z])=>K.lantern(x,z));
        [[-6,8],[6,8]].forEach(([x,z])=>K.bench(x,z,0));K.cart(-10,24,.5);K.barrel(-17.5,4.6);K.barrel(19.4,3.4);
        /* terrace walls along the contours, with gaps for the lanes */
        [[[-30,8],[-8.5,8]],[[4.5,8],[30,8]],[[-30,-9.5],[-12.5,-9.5]],[[12.5,-9.5],[30,-9.5]],[[-30,24],[-9,24]],[[2,22],[30,22]]].forEach(p=>K.wall(p,{up:.4}));
        /* stone-paved lanes up and down the hill, low stone walls where the ground falls away, a paved square (Paul, 13 Dec 2026, Conques photo:
           'ทางเดินในเมืองจะเป็นขึ้นลงเนิน เป็นพื้นหินปูแบบนี้') */
        if(TTLOOK2){/* the painting's market, welcome gate, fences and logs */
          K.stall(-2.2,-4.2,.1,{col:'#e8b830',goods:['#e86a3a','#6aa84a','#f2c230']});K.stall(2.6,-4.4,-.1,{col:'#5a9a5a',goods:['#c84a5a','#e8d8b0','#8a5a3a']});K.cart(8.6,2.6,-.6);
          K.gateSign('WELCOME TO|TIMBER TOWN',0,44.5,0);
          brook(R,C,BROOK,K);
          K.fence([[-3,46],[-3.4,38],[-6,31]]);K.fence([[3,46],[3.4,38],[6.4,32]]);K.fence([[-40,30],[-22,31],[-12,34]]);K.fence([[14,34],[24,31],[30,30.4]]);K.fence([[-38,-20],[-38,6]]);K.fence([[38,-20],[38,6]]);
          K.logs(-8,38,{n:4,rows:3,len:3});K.logs(9.5,39,{n:3,rows:2,len:2.6,rot:.4});K.cart(-6.5,34,.9);K.logs(26,10,{n:3,rows:2,len:2.4,rot:1.2});
          [[-4.5,41],[4.5,41],[-14,30],[16,30]].forEach(([x,z])=>K.lantern(x,z));}
        K.lane([[-9.6,-.5],[9.6,-.5]],{w:12.4,wall:false,walk:true});K.lane(LANE,{w:2.4});[LW,LE].forEach(P=>K.lane(P,{w:2}));[LS,LS2].forEach(P=>K.lane(P,{w:1.8}));
        kitDone(R,C);C.HALLDOOR=hall.door;
        scenery(C,{base:{n:10,e:6,w:6},lift:6});},
      tick:(dt,t,C)=>{tickKit(C,dt);if(C.BROOKU){C.BROOKU.t.value+=dt;try{C.BROOKU.dark.value=nt();}catch(e){}}},
      targets:(TT,C)=>{try{townTargets(TT,C);}catch(e){console.warn('timber targets',e);}}});
    TIMBER.maps.timber=C;C.yAt=yAt;reg({id:'timber',zone:'timber',kind:'town',parent:null,name:{en:'Timber Town',th:'ทิมเบอร์ทาวน์'},art:null,stories:['tmade']});
    EDGES.link('tlow','n','timber','s',{pa:[5707,-44],pb:[5870,44],la:'Timber Town',lb:'Mill Lake'});}
  /* a flowing brook laid on the ground: one ribbon mesh (flow stripes, foam where it drops, soft edges), a darker bed under it, rocks on the banks,
     an arched footbridge; Kip may wade it (no digging into the ground: EDGEMAP's IslandMap would turn a hollow into a deep pool) */
  function brook(R,C,P,K){const pts=[];for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.ceil(L/.8));for(let k=0;k<n;k++){const t=k/n;pts.push([ax+(bx-ax)*t,az+(bz-az)*t]);}}pts.push(P[P.length-1]);
    /* smooth the corners */for(let it=0;it<3;it++)for(let i=1;i<pts.length-1;i++)pts[i]=[(pts[i-1][0]+pts[i][0]*2+pts[i+1][0])/4,(pts[i-1][1]+pts[i][1]*2+pts[i+1][1])/4];
    const pos=[],uv=[],bed=[],idx=[];let s=0;const hw=i=>.95+.35*Math.sin(i*.37)+(i>pts.length*.75?.35:0);
    /* the water is level across the stream and sits above the highest ground in each cross-section (Paul, 16 Dec 2026: 'แก้น้ำตกหน่อย'): before, only the two bank points set the height, so ground bumps in the middle poked through the ribbon as black holes */
    const NRM=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;return[-tz/l,tx/l];});
    const ys=pts.map((p,i)=>{const w=hw(i)*1.35;let m=-1e9;for(const q of[-1,-.5,0,.5,1])m=Math.max(m,C.gH(p[0]+NRM[i][0]*w*q,p[1]+NRM[i][1]*w*q));return m;});
    const ysm=ys.slice();for(let it=0;it<4;it++)for(let i=1;i<ysm.length-1;i++)ysm[i]=(ysm[i-1]+ysm[i]*2+ysm[i+1])/4;for(let i=0;i<ys.length;i++)ys[i]=Math.max(ys[i],ysm[i]);
    for(let i=0;i<pts.length;i++){const nx=NRM[i][0],nz=NRM[i][1],[x,z]=pts[i];
      if(i)s+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);const w=hw(i);[-1,1].forEach(q=>{const X=x+nx*w*q,Z=z+nz*w*q;pos.push(X,ys[i]+.09,Z);uv.push((q+1)/2,s);const W2=w*1.35;bed.push(x+nx*W2*q,ys[i]+.03,z+nz*W2*q);});
      if(i<pts.length-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
    const mk=(arr,mat,ro)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));if(arr===pos)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.renderOrder=ro||0;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);return m;};
    mk(bed,new THREE.MeshLambertMaterial({color:0x5a5440,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
    /* slope per vertex row -> foam */const sl=new Float32Array(pos.length/3);for(let i=0;i<pts.length;i++){const y0=ys[i],y1=ys[Math.min(pts.length-1,i+3)];const f=Math.min(1,Math.max(0,(y0-y1)/.9));sl[i*2]=sl[i*2+1]=f;}
    const U={t:{value:0},dark:{value:0}};C.BROOKU=U;const wm=new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
      vertexShader:'attribute float fo;varying vec2 vU;varying float vF;void main(){vU=uv;vF=fo;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      /* soft streaks that run WITH the flow (not rungs across it), broken white water where it drops, dimmed at night (it was a bright unlit teal band in the dark) */
      fragmentShader:'uniform float t;uniform float dark;varying vec2 vU;varying float vF;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
        'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}'+
        'void main(){float e=abs(vU.x-.5)*2.;float sp=t*1.4;'+
        'float fl=n(vec2(vU.x*5.5,vU.y*.55-sp))*.6+n(vec2(vU.x*12.,vU.y*1.05-sp*1.5+3.1))*.4;'+
        'vec3 deep=vec3(.17,.43,.5),sh=vec3(.46,.72,.70);vec3 c=mix(deep,sh,clamp(e*.7+fl*.35,0.,1.));'+
        'c+=vec3(.5,.6,.6)*smoothstep(.68,.92,n(vec2(vU.x*9.,vU.y*.35-sp*1.3)))*.3;'+
        'float fz=smoothstep(.45,.8,n(vec2(vU.x*7.,vU.y*1.4-sp*2.4)))*vF;'+
        'float ed=smoothstep(.62,1.,e)*(.3+.5*n(vec2(vU.x*4.,vU.y*2.-sp)));'+
        'c=mix(c,vec3(.93,.96,.95),clamp(fz*1.1+ed,0.,1.)*.82);'+
        'c=mix(c,c*vec3(.2,.28,.4),dark);'+
        'gl_FragColor=vec4(c,mix(.88,.0,smoothstep(.86,1.,e)));}'});
    const wg=mk(pos,wm,2);wg.geometry.setAttribute('fo',new THREE.BufferAttribute(sl,1));wg.castShadow=false;
    /* bank rocks: one instanced mesh */const N=Math.min(220,pts.length*2),rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.28,0),new THREE.MeshLambertMaterial({color:0x8a8780}),N),M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),r=rnd(907);let n=0;
    for(let i=1;i<pts.length-1&&n<N;i++){if(r()<.25)continue;const a=pts[i-1],b=pts[i+1];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;const nx=-tz/l,nz=tx/l,qq=r()<.5?-1:1,w=hw(i)+.1+r()*.35,X=pts[i][0]+nx*w*qq,Z=pts[i][1]+nz*w*qq,sc=.5+r()*1.1;
      e.set(r()*3,r()*3,r()*3);q.setFromEuler(e);M4.compose(new THREE.Vector3(X,C.gH(X,Z)+.05*sc,Z),q,new THREE.Vector3(sc,sc*.6,sc));rm.setMatrixAt(n++,M4);
      const col=new THREE.Color().setHSL(.08,.05,.42+r()*.2);rm.setColorAt(n-1,col);}
    rm.count=n;rm.castShadow=true;rm.receiveShadow=true;rm.__pxSkip=1;R.add(rm);
    /* an arched footbridge over the brook by the east terraces */try{const i=pts.findIndex(p=>p[1]>3),a=pts[i-2],b=pts[i+2],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz),nx=-tz/l*2.4,nz=tx/l*2.4,[x,z]=pts[i];
      K.arch({x1:x-nx,z1:z-nz,x2:x+nx,z2:z+nz,y:Math.max(C.gH(x-nx,z-nz),C.gH(x+nx,z+nz)),h:.55,w:1.5});}catch(e){console.warn('brook bridge',e);}
    C.BROOK=pts;}
  const W=(k,lx,lz)=>{const C=TIMBER.maps[k];return[C.CX+lx,C.CZ+lz];};
  const inZ=k=>{try{return zoneOf(player.x)===k;}catch(e){return false;}};
  const inTT=()=>{try{const z=zoneOf(player.x);return z==='timber'||z==='tlow'||z==='tgorge';}catch(e){return false;}};

  /* ======================= people (Anime Character Engine: beavers, a bear, a possum, an owl) ======================= */
  function mkModel(cast,h,patch){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[cast]));if(patch)patch(sp);const M=ANIME_CHARS.create(sp,{gammaOut:true});
    M.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});M.root.scale.setScalar(h*.95/(sp.h||1.6));return M;}
  const beaver=(fur,fur2,o)=>sp=>{Object.assign(sp,{species:'beaver',fur,fur2,muzzle:fur2,paw:'#3a2418',headR:.115,wide:1.12,tail:{r:.05,c:'#3e2a1e',s:[1.5,.32,2.8],rx:-.2}},o||{});sp.face=Object.assign({},sp.face,{iris:'#2a1a10',iris2:'#7a4a2a',mouth:false,blush:true});};
  const npc=(id,o)=>TIMBER.NPC[id]=Object.assign({id,h:1.5,M:null},o);
  npc('alder',{name:'Master Alder',zone:'timber',at:()=>{const C=TIMBER.maps.timber;return C.HALLDOOR?[C.CX+C.HALLDOOR[0]+2.6,C.HALLDOOR[1]+1.4]:W('timber',2.6,-3.6);},cast:'bob',h:1.5,
    patch:sp=>{beaver('#6e4a30','#a87e56')(sp);sp.hat={k:'beanie',c:'#3a4a3a',b:'#c8a040'};sp.cloth=Object.assign({},sp.cloth,{shirt:'#5a7a4a',pat:'check',trim:'#e8dcc0',pants:'#4a3a2a',boots:'#3a2a1e',apron:'#a8743f',long:true});sp.acc={belt:'#3a2418',pouch:'#8a5a32'};sp.prop=null;}});
  npc('chip',{name:'Chip',zone:'tlow',at:()=>{const C=TIMBER.maps.tlow;const M=C.KIT&&C.KIT.named.mill;return M?[M.saw[0]+C.CX+2.2,M.saw[1]+.4]:W('tlow',MILL.x+2,MILL.z+5);},cast:'bob',h:1.3,
    patch:sp=>{beaver('#8a5a36','#c09468')(sp);sp.hat={k:'cap',c:'#e86a2a',b:'#c84a1a'};sp.cloth=Object.assign({},sp.cloth,{shirt:'#e8c040',pat:'plain',trim:'#a85a2a',pants:'#3a4a6a',boots:'#5a3a22',shorts:true});sp.acc={};sp.prop=null;}});
  npc('bramble',{name:'Granny Bramble',zone:'timber',at:()=>W('timber',15.8,22.2),cast:'bob',h:1.6,
    patch:sp=>{Object.assign(sp,{species:'bear',fur:'#8a5a3a',fur2:'#d8b080',muzzle:'#d8b080',headR:.13,wide:1.25});sp.hat={k:'bandana',c:'#f2e8d0'};sp.cloth=Object.assign({},sp.cloth,{shirt:'#c84a5a',pat:'floral',trim:'#fff4e0',pants:'#6a4a3a',boots:'#4a3a2a',apron:'#f6f0e2',long:true});sp.acc={scarf:'#f2e6c8'};sp.prop=null;
      sp.face=Object.assign({},sp.face,{glasses:'#c8a83a',iris:'#2a1a10',iris2:'#7a5a3a',blush:true,mouth:true});}});
  npc('nell',{name:'Nell',zone:'timber',at:()=>W('timber',-14.4,4.6),cast:'remy',h:1.5,
    patch:sp=>{Object.assign(sp,{fur:'#8a8a92',fur2:'#e4e2e6'});sp.hat=null;sp.prop='cup';sp.cloth=Object.assign({},sp.cloth,{shirt:'#3a6a8a',pat:'plain',trim:'#f2e6c8',pants:'#4a3a2e',apron:'#c8a070'});sp.acc={scarf:'#e8a040'};}});
  npc('fennick',{name:'Old Fennick',zone:'tlow',at:()=>W('tlow',JET.x-3.4,JET.z+1.8),cast:'hoot',h:1.45,
    patch:sp=>{Object.assign(sp,{fur:'#7a7068',fur2:'#d8d0c4',wingArms:'#5e5650'});sp.hat={k:'sun',c:'#c8b080',b:'#5a4a3a'};sp.prop='lantern';}});
  const at=k=>{const n=TIMBER.NPC[k];return n.x!=null?[n.x,n.z]:n.at();};
  TIMBER.at=at;
  function npcTick(dt){for(const k in TIMBER.NPC){const n=TIMBER.NPC[k];const here=running&&!VISIT&&inZ(n.zone)&&TRIPS[n.zone]&&TRIPS[n.zone].built;
      if(here&&!n.M){try{const P=n.at();n.x=P[0];n.z=P[1];n.M=mkModel(n.cast,n.h,n.patch);const C=TIMBER.maps[n.zone];n.M.root.position.set(n.x,C.K.h(n.x,n.z),n.z);n.M.root.rotation.y=0;C.T.G.add(n.M.root);}catch(e){console.warn('timber npc',k,e);n.M=false;}}
      if(n.M){const d=Math.hypot(player.x-n.x,player.z-n.z);n.M.root.visible=here&&d<24;/* far villagers are not drawn (each is ~60 meshes) */if(!n.M.root.visible)continue;const want=d<6?Math.atan2(player.x-n.x,player.z-n.z):0;let a=n.M.root.rotation.y;a+=((want-a+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*4);n.M.root.rotation.y=a;n.M.update(dt,0);}}}

  /* ======================= tap-in-time mini-game (one tap at a time, retry on the spot) ======================= */
  function beat(o,cb){if(TIMBER.autoWin){cb&&cb(o.n||6,o.n||6);return;}const el=document.createElement('div');el.id='ttMG';el.style.cssText='position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(40,24,10,.38)';
    el.innerHTML='<div style="width:min(94vw,430px);max-height:100dvh;overflow:auto;background:#fbf3e4;border:3px solid #7a4e2a;border-radius:16px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.3);color:#3a2a1e;text-align:center;font-family:inherit">'+
      '<div style="font-weight:700;font-size:18px">'+o.icon+' '+o.title+'</div><div id="ttst" style="margin:6px 0 10px;font-size:14px">'+o.hint+'</div>'+
      '<div id="tttr" style="position:relative;height:46px;border-radius:23px;background:#e8d6b8;overflow:hidden"><div style="position:absolute;left:14%;top:4px;bottom:4px;width:38px;margin-left:-19px;border-radius:50%;border:4px solid #7a4e2a;background:rgba(242,194,48,.45)"></div></div>'+
      '<div id="ttsc" style="margin-top:8px;font-size:14px;letter-spacing:2px"></div>'+
      '<button type="button" id="ttgo" style="margin-top:10px;font:700 18px inherit;padding:12px 34px;border-radius:12px;border:2px solid #7a4e2a;background:#ffe28a;color:#3a2a1e">'+(o.btn||'Tap!')+'</button></div>';
    document.body.appendChild(el);const prev=overlay;overlay='ttmg';const tr=el.querySelector('#tttr'),st=el.querySelector('#ttst'),sc=el.querySelector('#ttsc');
    const N=o.n||6,gap=o.gap||.9,spd=o.speed||.34;/* track widths per second */let t0=performance.now()/1000+.8;const notes=[];for(let i=0;i<N;i++){const d=document.createElement('div');d.textContent=o.icon;d.style.cssText='position:absolute;top:6px;font-size:26px;width:34px;margin-left:-17px;text-align:center;transition:none';tr.appendChild(d);notes.push({t:t0+i*gap*(1+(o.swing&&i%2?.25:0)),d,res:null});}
    let hits=0,miss=0,live=true;const draw=()=>{const now=performance.now()/1000;for(const nn of notes){const x=.14+(nn.t-now)*spd;if(nn.res==null&&x<.04){nn.res=0;miss++;flash('miss');}nn.d.style.left=(Math.max(-.1,x)*100)+'%';nn.d.style.opacity=nn.res==null?1:.25;}
      sc.textContent=notes.map(nn=>nn.res==null?'·':nn.res?'●':'×').join(' ');if(notes.every(nn=>nn.res!=null)){finish();return;}if(live)requestAnimationFrame(draw);};
    const flash=w=>{st.textContent=w==='hit'?(o.hitText||'Clean!'):'Missed one…';st.style.color=w==='hit'?'#3a7a3a':'#a83a2a';};
    const tap=()=>{if(!live)return;const now=performance.now()/1000;let best=null,bd=9;for(const nn of notes){if(nn.res!=null)continue;const dx=Math.abs(.14+(nn.t-now)*spd-.14);if(dx<bd){bd=dx;best=nn;}}
      if(best&&bd<.075){best.res=1;hits++;flash('hit');try{sfx&&sfx('pop');}catch(e){}}else if(best&&bd<.2){best.res=0;miss++;flash('miss');}};
    const key=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();tap();}};addEventListener('keydown',key,true);el.querySelector('#ttgo').onclick=tap;tr.onclick=tap;
    function finish(){live=false;removeEventListener('keydown',key,true);const ok=hits>=(o.need||Math.ceil(N*.66));st.style.color='#3a2a1e';st.textContent=ok?(o.win||'Done!')+' ('+hits+'/'+N+')':'Not quite ('+hits+'/'+N+'). Try again?';
      const b=el.querySelector('#ttgo');b.textContent=ok?'OK':'Try again';b.onclick=()=>{el.remove();overlay=prev||null;if(ok){try{window.JOBXP&&JOBXP.add('wood',3);}catch(e){}cb&&cb(hits,N);}else beat(o,cb);};
      if(!ok){const c=document.createElement('button');c.textContent='Later';c.style.cssText='margin:10px 0 0 8px;font:600 15px inherit;padding:10px 18px;border-radius:12px;border:2px solid #7a4e2a;background:#f4ead8;color:#3a2a1e';c.onclick=()=>{el.remove();overlay=prev||null;};b.after(c);}}
    TIMBER.mg={tap,notes,el};requestAnimationFrame(draw);}
  TIMBER.beat=beat;

  /* ======================= work: chop, saw, build ======================= */
  const TTT=TT;
  function chopAt(i){const t=TT();if(t.chop[i]===RD()){say1('Kip','I’ve chopped this one today. The forest needs a rest, Master Alder says.');return;}
    beat({icon:'🪓',title:'Chop a log',hint:'Tap when the axe reaches the ring.',n:4,need:3,gap:1,speed:.32,hitText:'Thunk!',win:'Timber!'},()=>{t.chop[i]=RD();t.logs=(t.logs||0)+1;try{JOBXP.add('wood',4);}catch(e){}save();toast('🪵 +1 log ('+t.logs+')',2.2);daily('chop');});}
  function sawmill(){const t=TT();if(!(t.logs>0)){say1('Chip','No logs, no planks! Chop one at a fir with a ribbon round it, then bring it here. The wheel does the hard work.');return;}
    beat({icon:'🪚',title:'Saw planks',hint:'Feed the log: tap on each beat of the saw.',n:6,need:4,gap:.7,speed:.36,hitText:'Zzzip!',win:'Three planks'},()=>{t.logs--;t.planks=(t.planks||0)+3;try{JOBXP.add('wood',6);}catch(e){}save();toast('🪵 −1 log · +3 planks ('+t.planks+')',2.4);daily('saw');});}
  const usePlanks=(n)=>{const t=TT();if((t.planks||0)<n){say1('Master Alder','That takes '+n+' planks, Kip. You have '+(t.planks||0)+'. The sawmill down by the lake turns logs into planks.');return false;}t.planks-=n;save();return true;};
  function giveDeco(k,name){try{if(!(S.cafeOwn&&S.cafeOwn[k]))JOBXP.add('wood',40);}catch(e){}S.cafeOwn=S.cafeOwn||{};S.cafeOwn[k]=1;S.cafeInv=S.cafeInv||{};S.cafeInv[k]=(S.cafeInv[k]||0)+1;try{save();}catch(e){}
    toast('🪑 '+name+' · in your storage (Quokka Shed → Decorate → Stored)',4.2);}
  TIMBER.giveDeco=giveDeco;

  /* ======================= furniture quests (side quests, one piece each) ======================= */
  const QS={};const step=id=>(S.sq&&S.sq[id])||0;
  function quest(q){q.zone='timber';q.mood=q.mood||'heart';q.steps.forEach(s=>{if(!s.zone)s.zone='timber';s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i>=q.steps.length){const p=rw(q.coins);S.coins+=p;L.push({who:'\u{1F49B} Side quest complete',text:q.title+' · +'+p+' coins. '+q.outro});if(S.track==='sq_'+id)S.track=null;try{q.done&&q.done();}catch(e){}}
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  TIMBER.adv=adv;TIMBER.step=step;TIMBER.QS=QS;
  const BENCHW=()=>W('timber',BENCH.x,BENCH.z+.4),STEAMW=()=>W('timber',STEAM.x,STEAM.z+1.1),BOARDW=()=>W('timber',BOARD.x,BOARD.z+1.2);
  const LAKEEND=()=>{const C=TIMBER.maps.tlow;try{const e=C.W&&C.W.spots&&C.W.spots.end;if(e)return[C.CX+e[0],e[1]];}catch(e){}return W('tlow',JET.x-10,JET.z);};
  const logsTp=()=>{const t=TT();if(!inZ('tlow'))return null;const i=CHOP.findIndex((c,i)=>t.chop[i]!==RD());return i>=0?W('tlow',CHOP[i][0]+1.6,CHOP[i][1]+1.4):null;};
  const sawTp=()=>{const C=TIMBER.maps.tlow,M=C.KIT&&C.KIT.named.mill;return M?[M.saw[0]+C.CX,M.saw[1]+.6]:null;};
  const planksStep=(n)=>({get l(){return 'Get '+n+' planks: chop logs at the ribboned firs, saw them at the mill ('+Math.min(n,TT().planks||0)+'/'+n+')';},zone:'tlow',tp:()=>TT().logs>0?sawTp():logsTp()});
  const PLATES=[[-25,15.6,'the stone house by the west lane'],[25,16.4,'the house with the hip roof'],[4,28.6,'the little house on the lane']];
  quest({id:'tt_chest',title:'A Chest for Blankets',giver:'Master Alder',coins:80,
    desc:'Master Alder runs Woodwork Hall. Every new apprentice starts the same way: a blanket chest, from the tree to the last hinge.',
    steps:[{l:'Talk to Master Alder at Woodwork Hall',tp:()=>at('alder')},planksStep(6),{l:'Build the chest at the woodwork bench',tp:BENCHW},{l:'Show Master Alder your chest',tp:()=>at('alder')}],
    outro:'The blanket chest is in your storage: place it in the Quokka Shed.',done:()=>{TT().done.ttchest=1;giveDeco('ttchest','Blanket chest');}});
  quest({id:'tt_table',title:'Bramble’s Long Table',giver:'Granny Bramble',coins:100,
    desc:'Granny Bramble’s bakery table has fed half the town and wobbles like a jelly. A new farmhouse table needs long planks and a smooth top.',
    steps:[{l:'Talk to Granny Bramble at the bakery',tp:()=>at('bramble')},planksStep(9),{l:'Plane the tabletop smooth at the woodwork bench',tp:BENCHW},{l:'Build the table and bring Bramble the news',tp:()=>at('bramble')}],
    outro:'Bramble’s nephew built a twin of her new table for your shed. It is in your storage.',done:()=>{TT().done.tttable=1;giveDeco('tttable','Farmhouse table');}});
  quest({id:'tt_rocker',title:'A Chair for the Jetty',giver:'Old Fennick',coins:110,
    desc:'Old Fennick lights the lanterns on the lake jetty and would like to rock while the mist lifts. Rockers are bent, not cut: soak the slats in the lake, then steam them.',
    steps:[{l:'Talk to Old Fennick on the lake jetty',zone:'tlow',tp:()=>at('fennick')},planksStep(6),{l:'Soak two slats off the end of the jetty',zone:'tlow',tp:LAKEEND},
      {l:'Bend the slats at the steam box by Woodwork Hall',tp:STEAMW},{l:'Build the rocking chair at the bench',tp:BENCHW},{l:'Bring the rocker to Old Fennick',zone:'tlow',tp:()=>at('fennick')}],
    outro:'Fennick says one rocker is lonely: the second one you made is in your storage.',done:()=>{TT().done.ttrocker=1;giveDeco('ttrocker','Rocking chair');}});
  quest({id:'tt_dresser',title:'Nell’s Plate Dresser',giver:'Nell',coins:120,mood:'funny',
    desc:'Nell lent her good plates to three neighbours for a wedding and never got them back. Collect them, then build a dresser so they never wander again.',
    steps:[{l:'Talk to Nell at the inn',tp:()=>at('nell')},{get l(){return 'Collect Nell’s plates from three neighbours ('+Object.keys(TT().q.plates||{}).length+'/3)';},tp:()=>{const p=TT().q.plates||{};const i=PLATES.findIndex((q,i)=>!p[i]);return i>=0?W('timber',PLATES[i][0],PLATES[i][1]):at('nell');}},
      planksStep(12),{l:'Build the dresser at the woodwork bench',tp:BENCHW},{l:'Give Nell her plates and her dresser',tp:()=>at('nell')}],
    outro:'Nell had a spare dresser in the cellar “for emergencies”. It is in your storage.',done:()=>{TT().done.ttdresser=1;giveDeco('ttdresser','Kitchen dresser');}});
  quest({id:'tt_bed',title:'Master Alder’s Test',giver:'Master Alder',coins:200,
    desc:'Four pieces made, four neighbours happy. Master Alder has one last test before you can call yourself a Timber Town carpenter: a bed with a carved headboard.',
    steps:[{l:'Talk to Master Alder (after the chest, table, rocker and dresser)',tp:()=>at('alder')},planksStep(12),{l:'Carve the headboard at the woodwork bench',tp:BENCHW},{l:'Build the bed and call Master Alder',tp:()=>at('alder')}],
    outro:'Your bed is in your storage, and your name is carved on the Woodwork Hall board.',done:()=>{const t=TT();t.done.ttbed=1;t.carpenter=1;giveDeco('ttbed','Timber Town bed');}});
  /* ---- ten more furniture quests (Paul, 13 Dec 2026: 'เฟอนิเจอเพิ่มอีก 10 ชิ้นจากเควสใน timbertown สร้างเควสเพิ่มได้'): each giver's new jobs open
     after that giver's first quest (Alder's after his test, Chip's after the blanket chest), one at a time per giver, in this order */
  const MORE=[
    {id:'tt_clock',k:'ttclock',piece:'Grandfather clock',giver:'fennick',after:'tt_rocker',coins:140,n:10,title:'A Clock for the Lamplighter',
      desc:'Old Fennick lights the lanterns by the feel of the dusk, and lately he is late. A tall clock with a big round face would keep him honest.',
      ask:['Hoo. Last night I lit the lanterns an hour late. Nell said the moths complained.','A tall clock, Kip. Ten planks, a big face I can read without my spectacles, and a pendulum that ticks like a heartbeat.'],
      make:'Tick… tock. Ten planks, one pendulum and a fir tree on top.',thanks:'Hoo hoo! Now I will be early. Nell will complain about that too.',
      G:{icon:'🕰️',title:'Build the grandfather clock',hint:'Case, face, pendulum: tap on every tick.',n:8,need:6,gap:.8,win:'Tick tock!'}},
    {id:'tt_settle',k:'ttsettle',piece:'Fireside settle',giver:'nell',after:'tt_dresser',coins:130,n:9,title:'A Seat by the Inn Fire',
      desc:'The inn’s fireside bench was used as firewood during the long winter (nobody admits who). Nell wants a high-backed settle that keeps the draughts off.',
      ask:['Someone burned my fireside bench in the long winter. I have my suspicions. They have antlers.','A settle, Kip: a bench with a tall back to stop the draughts. Nine planks, and carve some firs on the back. Guests love a fir.'],
      make:'A tall back, three carved firs and a cushion. No draught gets past this.',thanks:'Oh, that’s cosy. If anyone so much as looks at it with a match, I’ll know.'},
    {id:'tt_hall',k:'tthallstand',piece:'Hall tree',giver:'nell',after:'tt_settle',coins:110,n:7,title:'Hats at the Door',
      desc:'Inn guests drop wet coats and hats everywhere. Nell wants a hall tree by the door: hooks, a mirror and a bench for muddy boots.',
      ask:['Wet coats on chairs, hats on the stew pot. I found a boot in the bread bin.','A hall tree by the door: hooks, a little mirror, a bench to sit and pull your boots off. Seven planks.'],
      make:'Three hooks, a mirror and a boot bench. Hats have a home now.',thanks:'A place for everything! Now the guests only lose their manners.'},
    {id:'tt_honey',k:'tthoney',piece:'Honey jar shelf',giver:'bramble',after:'tt_table',coins:100,n:6,title:'Bramble’s Honey Shelf',
      desc:'Granny Bramble’s honey jars live in a tower on the floor, and the tower falls over every Tuesday. She needs a proper shelf.',
      ask:['Every Tuesday my honey tower falls over. Every Tuesday I eat what spills. It’s a lovely tradition, but my floor is sticky.','A shelf, dear. Six planks, deep enough for a jar, with a lip so they can’t roll off.'],
      make:'Four shelves with little lips. The jars stay put. Even on Tuesdays.',thanks:'Look at them all lined up like little suns! Take a jar. Take a shelf, too: I had Chip make two.'},
    {id:'tt_horse',k:'tthorse',piece:'Rocking horse',giver:'bramble',after:'tt_honey',coins:150,n:9,steam:1,title:'A Horse for the Twins',
      desc:'Bramble’s grandcubs are visiting for the berry festival and want a horse. A rocking horse, she says, is the only kind that doesn’t eat the berries.',
      ask:['My grandcubs arrive for the berry festival and they want a horse. A real one would eat my berries.','A rocking horse, Kip. Nine planks, long curved rockers from the steam box, and a red saddle.'],
      make:'Mane, saddle, two big curved rockers. It rocks so gently.',thanks:'The twins will love it! Well. They’ll fight over it. But lovingly.'},
    {id:'tt_sled',k:'ttsled',piece:'Wooden sled',giver:'chip',after:'tt_chest',coins:90,n:5,steam:1,title:'Chip’s First Snow Sled',
      desc:'Chip has never had a sled, and the first snow on the mountain is coming. Steam-bent runners make it fly.',
      ask:['First snow is coming up on the mountain and I have never, ever had a sled. Not once!','Five planks, runners bent at the steam box so they curl up at the front. Red, please. Fast red.'],
      make:'Curly runners, red slats and a rope to pull it. It looks fast standing still.',thanks:'WOOO! I’m going to be the fastest beaver on the mountain! After lunch. And after the saw. And…'},
    {id:'tt_cradle',k:'ttcradle',piece:'Rocking cradle',giver:'chip',after:'tt_sled',coins:120,n:7,steam:1,title:'A Cradle for Pip',
      desc:'Chip has a new baby sister, Pip, who only sleeps when she is being rocked. A cradle that rocks itself (almost) would save the family.',
      ask:['I have a baby sister! Her name is Pip and she does not sleep. Ever. Unless someone rocks her.','A rocking cradle. Seven planks, two curved rockers from the steam box. Little fir trees on the ends, she likes trees.'],
      make:'A cradle with a soft blanket and two tiny firs. It rocks with one finger.',thanks:'She’s asleep! She’s ASLEEP! Shh. Don’t clap. Thank you, Kip.'},
    {id:'tt_wheel',k:'ttwheel',piece:'Spinning wheel',giver:'fennick',after:'tt_clock',coins:130,n:8,steam:1,title:'Wren’s Spinning Wheel',
      desc:'Fennick’s wife Wren spins wool for the whole town’s scarves, but her old wheel finally cracked. The rim has to be steam-bent in one piece.',
      ask:['My Wren knits scarves for half the town. Her wheel cracked, and now the town is cold and she is cross.','A spinning wheel, Kip. Eight planks, a rim bent round in the steam box, and spokes like the sun.'],
      make:'A round rim, eight spokes and a treadle. It spins like a dream.',thanks:'Hoo. Wren says thank you, and that you’ll be getting a scarf. Whether you want one or not.'},
    {id:'tt_wardrobe',k:'ttwardrobe',piece:'Carved wardrobe',giver:'alder',after:'tt_bed',coins:180,n:14,title:'The Master’s Wardrobe',
      desc:'A real Timber Town carpenter has one big job left: a wardrobe with carved doors, for the hall’s guest room.',
      ask:['A carpenter now, and already bored? Good. The guest room at the hall has a pile of coats and no wardrobe.','Fourteen planks. Two tall doors, a fir carved on each, a drawer at the bottom. Take your time on the doors.'],
      make:'Two tall doors, a carved fir on each, a drawer that slides like butter.',thanks:'I could not have carved those firs better. Fine. Slightly better. But only slightly.',
      G:{icon:'🚪',title:'Carve the wardrobe doors',hint:'Two doors, one fir each. Keep the chisel steady.',n:10,need:7,gap:.66,swing:1,win:'Beautiful doors'}},
    {id:'tt_desk',k:'ttdesk',piece:'Writing desk',giver:'alder',after:'tt_wardrobe',coins:160,n:10,title:'Letters Home',
      desc:'Master Alder has noticed Kip writing letters to Mum and Dad on a crate. Every carpenter deserves a proper writing desk.',
      ask:['I see you writing to your mum and dad on an apple crate. A carpenter who writes on a crate? No.','Ten planks. Little drawers for stamps and letters, a lid to keep the ink in. Make it for yourself this time.'],
      make:'Six little drawers, a flap for letters and an ink pot. Mum will love the next letter.',thanks:'Now write to them properly. And tell them the beavers of Timber Town said hello.'}];
  const LOWZ={fennick:1,chip:1};
  MORE.forEach(m=>{const nm=TIMBER.NPC[m.giver]?TIMBER.NPC[m.giver].name:m.giver,z=LOWZ[m.giver]?'tlow':'timber';
    m.G=m.G||{icon:'🔨',title:'Build the '+m.piece.toLowerCase(),hint:'Tap as each piece fits: cut, join, glue, finish.',n:7,need:5,gap:.76,win:'Well made!'};
    const st=[{l:'Talk to '+nm,zone:z,tp:()=>at(m.giver)},planksStep(m.n)];if(m.steam)st.push({l:'Bend the curved parts at the steam box by Woodwork Hall',tp:STEAMW});
    st.push({l:'Build the '+m.piece.toLowerCase()+' at the woodwork bench',tp:BENCHW},{l:'Bring the '+m.piece.toLowerCase()+' to '+nm,zone:z,tp:()=>at(m.giver)});
    m.sB=m.steam?3:2;m.sS=m.steam?2:-1;m.sD=st.length-1;
    quest({id:m.id,title:m.title,giver:nm,coins:m.coins,desc:m.desc,steps:st,outro:'The '+m.piece.toLowerCase()+' is in your storage: place it in the Quokka Shed.',done:()=>{TT().done[m.k]=1;giveDeco(m.k,m.piece);}});});
  const fin=id=>QS[id]&&step(id)>=QS[id].steps.length;
  function moreTalk(k){const L=MORE.filter(m=>m.giver===k),nm=TIMBER.NPC[k]?TIMBER.NPC[k].name:k;
    const cur=L.find(m=>step(m.id)>0&&!fin(m.id));
    if(cur){if(step(cur.id)===cur.sD){adv(cur.id,[{who:nm,text:cur.thanks}]);return true;}return false;}
    const nx=L.find(m=>!fin(m.id)&&!step(m.id)&&fin(m.after));if(nx){adv(nx.id,nx.ask.map(t=>({who:nm,text:t})));return true;}return false;}
  function moreBench(){const m=MORE.find(m=>step(m.id)===m.sB);if(!m)return false;if(!usePlanks(m.n))return true;beat(m.G,()=>adv(m.id,[{who:'Kip',text:m.make}]));return true;}
  function moreSteam(){const m=MORE.find(m=>m.steam&&step(m.id)===m.sS);if(!m)return false;
    beat({icon:'♨️',title:'Bend the curved parts',hint:'Ease them round the form: tap as the steam puffs.',n:6,need:4,gap:.9,win:'Curved just right'},()=>adv(m.id,[{who:'Kip',text:'Curved just right. Steam really is magic.'}]));return true;}
  TIMBER.MORE=MORE;
  const fourDone=()=>{const d=TT().done;return !!(d.ttchest&&d.tttable&&d.ttrocker&&d.ttdresser);};
  /* what each step's tap point does */
  function workBench(){if(moreBench())return;const id=['tt_chest','tt_table','tt_rocker','tt_dresser','tt_bed'].find(id=>{const s=step(id);return(id==='tt_chest'&&s===2)||(id==='tt_table'&&s===2)||(id==='tt_rocker'&&s===4)||(id==='tt_dresser'&&s===3)||(id==='tt_bed'&&s===2);});
    if(!id){say1('Kip','The woodwork bench. Saws, chisels, a pot of glue that smells like toast. I need a job from someone first.');return;}
    const need={tt_chest:6,tt_table:9,tt_rocker:6,tt_dresser:12,tt_bed:12}[id];if(need&&!usePlanks(need))return;
    const G={tt_chest:{icon:'🔨',title:'Build the blanket chest',hint:'Tap as each joint lines up: saw, fit, glue, hinge.',n:6,need:4,gap:.85,win:'A proper chest'},
      tt_table:{icon:'🪵',title:'Plane the tabletop',hint:'Long strokes: tap on every pass of the plane.',n:8,need:5,gap:.7,swing:1,win:'Smooth as butter'},
      tt_rocker:{icon:'🪑',title:'Build the rocking chair',hint:'Seat, back, rockers: tap as each piece slots in.',n:7,need:5,gap:.75,win:'It rocks!'},
      tt_dresser:{icon:'🍽️',title:'Build the plate dresser',hint:'Shelves, doors, plate rails: keep the rhythm.',n:8,need:5,gap:.72,win:'Plates welcome'},
      tt_bed:{icon:'🌲',title:'Carve the headboard',hint:'Master Alder is watching. Ten careful cuts.',n:10,need:8,gap:.62,speed:.4,swing:1,win:'Fir trees on the headboard!'}}[id];
    beat(G,()=>{adv(id,[{who:'Kip',text:{tt_chest:'Done! Lid on, hinges in. It even closes quietly.',tt_table:'The top is so smooth I can see my whiskers in it.',tt_rocker:'Rockers on. I had to sit in it. For science.',tt_dresser:'Shelves, doors and little rails so the plates can’t slide off.',tt_bed:'A fir forest carved right across the headboard.'}[id]}]);});}
  function steamBox(){if(step('tt_rocker')!==3&&moreSteam())return;if(step('tt_rocker')!==3){say1('Kip','A steam box: wood goes in stiff and comes out bendy. Like spaghetti.');return;}
    beat({icon:'♨️',title:'Bend the slats',hint:'Ease them round the form: tap as the steam puffs.',n:6,need:4,gap:.9,win:'Curved just right'},()=>adv('tt_rocker',[{who:'Kip',text:'Two curved rockers. Wood really does bend if you ask nicely.'}]));}

  /* ======================= Woodwork Hall order board (one order a real day) ======================= */
  const ORDERS=[{k:'chop',n:2,text:'Chop 2 logs at Mill Lake',pay:20,pl:1},{k:'saw',n:2,text:'Saw 2 logs into planks at the sawmill',pay:25,pl:2},{k:'chop',n:3,text:'Chop 3 logs for the winter woodpile',pay:30,pl:2},{k:'saw',n:3,text:'Saw 3 logs for Bramble’s new shelves',pay:35,pl:3}];
  const order=()=>{const t=TT(),d=RD();if(!t.ord||t.ord.d!==d)t.ord={d,i:d%ORDERS.length,c:0,took:0,paid:0};return t.ord;};
  function daily(k){const o=order();if(!o.took||o.paid)return;const O=ORDERS[o.i];if(O.k!==k)return;o.c++;save();if(o.c>=O.n)toast('📋 Order done! Collect your pay at the order board',3);}
  function board(){const o=order(),O=ORDERS[o.i];if(o.paid){say1('Order board','Today’s order is done. New orders go up every morning.');return;}
    if(!o.took){o.took=1;save();say([{who:'Order board',text:'Today: '+O.text+'. Pay: '+rw(O.pay)+' coins and '+O.pl+' planks.'},{who:'Kip',text:'I’ll take it!'}]);return;}
    if(o.c>=O.n){o.paid=1;try{JOBXP.add('wood',12);}catch(e){}TT().planks=(TT().planks||0)+O.pl;pay(rw(O.pay),'Woodwork Hall order');save();return;}say1('Order board',O.text+' ('+o.c+'/'+O.n+').');}
  TIMBER.order=order;

  /* ======================= talk ======================= */
  function talk(k){const t=TT();t.met[k]=1;save();const s=id=>step(id);if(moreTalk(k))return;
    if(k==='alder'){if(!s('tt_chest')){adv('tt_chest',[{who:'Master Alder',text:'A quokka in Woodwork Hall! Welcome, welcome. Mind the sawdust, it gets everywhere, even in the soup.'},
          {who:'Master Alder',text:'Want to make furniture? Then you start where we all started: a blanket chest. Six planks. Chop a log at the firs with ribbons by Mill Lake, Chip saws them at the mill.'}]);return;}
      if(s('tt_chest')===3){adv('tt_chest',[{who:'Master Alder',text:'Tight corners, square lid, no glue drips. Hmm. HMM. Very good. Take it home.'}]);return;}
      if(s('tt_chest')>=4&&!s('tt_bed')&&fourDone()){adv('tt_bed',[{who:'Master Alder',text:'Chest, table, rocker, dresser. The whole town is talking about you. One last test: a bed with a carved headboard. Twelve planks, and no rushing the carving.'}]);return;}
      if(s('tt_bed')===3){adv('tt_bed',[{who:'Master Alder',text:'Fir trees, all the way across. I carved my first headboard forty years ago and it was worse than this. You are a Timber Town carpenter now, Kip.'}]);return;}
      say1('Master Alder',fourDone()?'Twelve planks for the bed, and steady hands for the headboard.':['Every piece of furniture starts as a tree. Treat it kindly.','Granny Bramble’s table, Fennick’s rocker, Nell’s dresser: the town keeps a carpenter busy.','Measure twice, cut once, and have a pie in between.'][RD()%3]);return;}
    if(k==='bramble'){if(!s('tt_table')){adv('tt_table',[{who:'Granny Bramble',text:'Oh, a new face! Sit, sit… no, not at that table, it wobbles. Forty years of bread on it.'},{who:'Granny Bramble',text:'Alder says you can build. A long farmhouse table, dear: nine planks, smooth top, no splinters in my scones.'}]);return;}
      if(s('tt_table')===3){adv('tt_table',[{who:'Granny Bramble',text:'Look at that top, you could skate on it! Have a honey bun. Have two.'}]);return;}
      say1('Granny Bramble',['Bread’s out at seven. The smell does the shouting for me.','Chip eats more buns than the whole mill crew.','Fresh honey from the hills today.'][RD()%3]);return;}
    if(k==='nell'){if(!s('tt_dresser')){adv('tt_dresser',[{who:'Nell',text:'Kip, isn’t it? Room’s free, tea’s hot, gossip’s fresher. But I have a problem.'},{who:'Nell',text:'I lent my good plates for a wedding. Three houses, three stacks, never came back. Fetch them, then build me a dresser so they stay put.'}]);return;}
      if(s('tt_dresser')===4){adv('tt_dresser',[{who:'Nell',text:'My plates! And a dresser with little rails! They’ll never escape again. Nobody touches them. Not even me.'}]);return;}
      say1('Nell',['The inn’s been here longer than the hall. Don’t tell Alder.','Fennick says the mist talks. Fennick also talks to his lanterns.','Stay for supper? It’s stew. It’s always stew.'][RD()%3]);return;}
    if(k==='fennick'){if(!s('tt_rocker')){adv('tt_rocker',[{who:'Old Fennick',text:'Hoo. Every morning I light the lanterns and every morning I stand. My knees would like a rocking chair.'},{who:'Old Fennick',text:'Rockers are bent, young quokka, not cut. Six planks, soak two slats off the end of my jetty, then steam them up at the hall.'}]);return;}
      if(s('tt_rocker')===5){adv('tt_rocker',[{who:'Old Fennick',text:'Hoo hoo! It rocks like a boat with manners. I may never stand again.'}]);return;}
      say1('Old Fennick',nt()>.5?'The lanterns make little moons on the water. Count them with me?':['The mist lifts by ten. Ask it nicely and it goes at nine.','Rowboats are free to look at. Rowing is for younger knees.'][RD()%2]);return;}
    if(k==='chip'){say1('Chip',(TT().logs>0?'You’ve got a log! Tap the saw bench and I’ll open the sluice.':'The wheel never stops, the saw never sleeps, and I never get a day off. I love it!'));}}

  /* ======================= tap points in the three maps ======================= */
  function townTargets(T,C){const t=TT(),push=(P,r,label,act)=>{if(P)T.push({x:P[0],z:P[1],r,label,act});};
    ['alder','bramble','nell'].forEach(k=>{const n=TIMBER.NPC[k];push(at(k),1.7,'Talk to '+n.name,()=>talk(k));});
    push(BENCHW(),1.8,'🔨 Woodwork bench',workBench);push(STEAMW(),1.6,'♨️ Steam box',steamBox);
    const o=order();push(BOARDW(),1.6,o.paid?'📋 Order board · done for today':o.took?'📋 Order board · '+ORDERS[o.i].text+' ('+o.c+'/'+ORDERS[o.i].n+')':'📋 Order board · today’s order',board);
    if(step('tt_dresser')===1){const p=t.q.plates=t.q.plates||{};PLATES.forEach(([x,z,name],i)=>{if(!p[i])push(W('timber',x,z),1.6,'🍽️ Ask for Nell’s plates',()=>{p[i]=1;save();toast('🍽️ Plates from '+name+' ('+Object.keys(p).length+'/3)',2.4);if(Object.keys(p).length>=3)adv('tt_dresser',[{who:'Kip',text:'Three stacks of plates. Every one of them had a story about the wedding.'}]);});});}
    if(t.carpenter)push(W('timber',HALL.x-2.4,HALL.z+8.9),1.2,'🪵 The carpenters’ board',()=>say1('Kip','There it is, carved under forty years of names: KIP. Timber Town carpenter.'));
    push(W('timber',13,21.6),1.6,'🥐 Bakery · honey bun (6 coins)',()=>{if(S.coins<6){toast('Not enough coins',1.8);return;}S.coins-=6;try{S.stamina=Math.min(100,(S.stamina||0)+25);}catch(e){}save();toast('🥐 Warm honey bun · +25 stamina',2.4);});}
  {const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(VISIT||!inTT())return T;const z=zoneOf(player.x);
      if(z==='tlow'){const push=(P,r,label,act)=>{if(P)T.push({x:P[0],z:P[1],r,label,act});};push(at('chip'),1.6,'Talk to Chip',()=>talk('chip'));push(at('fennick'),1.6,'Talk to Old Fennick',()=>talk('fennick'));
        if(step('tt_rocker')===2)push(LAKEEND(),1.8,'💧 Soak two slats in the lake',()=>{transit=true;fadeTarget=.6;setTimeout(()=>{fadeTarget=0;transit=false;adv('tt_rocker',[{who:'Kip',text:'Two slats, soaked right through. They smell like the lake.'}]);},900);});}
      /* a planks step finishes by itself once Kip has enough planks */
      const pl=TT().planks||0;MORE.forEach(m=>{if(step(m.id)===1&&pl>=m.n)S.sq[m.id]=2;});[['tt_chest',1,6],['tt_table',1,9],['tt_rocker',1,6],['tt_dresser',2,12],['tt_bed',1,12]].forEach(([id,s,n])=>{if(step(id)===s&&pl>=n&&!(id==='tt_rocker'))S.sq[id]=s+1;if(id==='tt_rocker'&&step(id)===1&&pl>=n)S.sq[id]=2;});}catch(e){console.warn('timber targets',e);}return T;};}
  /* Take me there: in another map, lead Kip along the way in (Marlo's van -> Serpentine -> Jarrah Forest -> Valley Bridge -> Mill Lake) */
  const ROUTE={srp:'srp>sjar',sjar:'sjar>tgorge',tgorge:'tgorge>tlow',tlow:'tlow>timber',timber:'timber>tlow'};
  function routeTo(zone){try{const z=zoneOf(player.x);if(z===zone)return null;if(z==='island'){const C=window.__CAMPFISH,d=C&&(C.door||C.npc);return d?{x:d.x,z:d.z,label:'Ride to Serpentine Falls with Marlo · then walk north to Timber Town'}:null;}
      let id=ROUTE[z];if(z==='timber'&&zone!=='tlow'&&zone!=='tgorge')return null;if(z==='tlow'&&(zone==='tgorge'))id='tlow>tgorge';if(!id)return null;const g=EDGES.gates.find(g=>g.id===id);if(!g)return null;const p=g.at||EDGES.place(g);return p?{x:p[0],z:p[1],label:'🚶 Walk to '+g.label}:null;}catch(e){return null;}}
  TIMBER.routeTo=routeTo;
  {const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const s=q.steps[step(id)];if(!s)return null;const zone=s.zone||'timber';
    if(!inZ(zone)){const r=routeTo(zone);if(r)return r;}const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;};}

  /* ======================= main story line 'tmade' (closed: STORY_CLOSED until Paul opens the map) ======================= */
  const CH={title:'Made by hand',giver:'Kupt the Botanist',coins:150,
    intro:'Your shed needs furniture, Kip, and the best furniture in the west comes from Timber Town, up in the hills past Serpentine Falls. Walk north through the Jarrah Forest and over the Valley Bridge. Ask for Master Alder.',
    outro:'Look at that, a piece you made yourself, from the tree up. Your dad will want to see this.',
    steps:[['Walk to Timber Town (Serpentine Falls, then north over the Valley Bridge)',{check:()=>!!(S.seenZ&&S.seenZ.timber),at:()=>{const r=routeTo('timber');return r||null;}}],
      ['Meet Master Alder at Woodwork Hall',{check:()=>!!TT().met.alder,at:()=>inZ('timber')?{x:at('alder')[0],z:at('alder')[1],label:'Master Alder'}:routeTo('timber')}],
      ['Make your first piece of furniture',{check:()=>Object.keys(TT().done).length>0,at:()=>{const s=sqTarget('tt_chest');return s;}}],
      ['Place it in the Quokka Shed',{check:()=>(S.shedDeco||[]).some(d=>/^tt/.test(d.k)),at:()=>null}]]};
  {const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();if(!D.tmade)D.tmade={name:'Timber Town',short:'Timber',chapters:[CH]};return D;};}
  try{STORY_ORDER.push('tmade');}catch(e){}
  /* the 'tmade' line opens the walk there: Jarrah Forest, Valley Bridge, Mill Lake, Timber Town (edge gates stay locked until then) */
  const TT_WAY=['sjar','tgorge','tlow','timber'];
  try{TT_WAY.forEach(id=>{if(!EDGES.lockMsg[id])EDGES.lockMsg[id]='🔒 The track to Timber Town opens with Kupt the Botanist’s story (after Island life).';});}catch(e){}
  setInterval(()=>{try{if(!running||VISIT||!storyOpen('tmade'))return;if(TT_WAY.some(id=>!(S.edgeOpen&&S.edgeOpen[id])))TT_WAY.forEach(id=>EDGES.open(id));}catch(e){}},2000);
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen()||!storyOpen('tmade'))return;S.storyIntro=S.storyIntro||{};if(S.storyIntro['tmade:0']||((S.story||{}).tmade||0)>0)return;
    S.storyIntro['tmade:0']=1;save();say([{who:CH.giver,text:CH.intro},{who:'New chapter',text:'Timber Town · '+CH.title+'. Open Quests to track it, then tap Take me there.'}]);}catch(e){}},1500);
  {const _so=storyOpen;storyOpen=function(a){if(a==='tmade')return !STORY_CLOSED.includes('tmade')&&!!(S.story&&(S.story.howto||0)>=1);return _so.apply(this,arguments);};}
  {const _st=storyTarget;storyTarget=function(a){if(a!=='tmade')return _st.apply(this,arguments);if(STORY_CLOSED.includes('tmade'))return null;const c=storyChap('tmade');if(!c)return null;const s=chapSteps(c).find(x=>!stepDone(x));return s?stepTarget(s):null;};}

  /* ======================= loop ======================= */
  let last=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;try{npcTick(dt);}catch(e){}try{if(!inTT())unview();}catch(e){}},50);
  /* the Quokka Shed decorator: pieces still locked say where they come from now that the map exists (owned pieces have no lock) */
  setInterval(()=>{try{document.querySelectorAll('.it.lock small').forEach(e=>{if(/Made in Timber Town · soon/.test(e.textContent))e.textContent='Deco Shop · or make it in Timber Town';});}catch(e){}},700);
  TIMBER.QA={give:(n)=>{const t=TT();t.planks=(t.planks||0)+(n||12);t.logs=(t.logs||0)+2;save();},to:(k,lx,lz)=>{tripEnsure(k);const C=TIMBER.maps[k];const a=lx==null?C.K.arrive:[C.CX+lx,lz];player.x=a[0];player.z=a[1];player.mesh.position.set(a[0],C.K.h(a[0],a[1]),a[1]);updateCamera(0,true);},
    chop:chopAt,saw:sawmill,bench:workBench,steam:steamBox,talk,board,TT};
  console.log('Timber Town lab on');
}catch(e){console.error('timber',e);}})();
