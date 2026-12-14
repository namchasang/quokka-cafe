// ---------- Quokka Farm: the garden as its own sub-map (Look Lab ?farm; Paul, 12 Dec 2026) ----------
// 'อยากเพิ่ม sub map ใน rottnest map เป็นแปลงผักที่สามารถปลูกพืชได้ วิธีเข้าคือเดินไปที่ hut ที่มีแปลงผักใน map แล้วกดเข้า จากนั้นก็จะเข้ามา
//  sub map เป็นมุมกล้องนี้เลย ผู้เล่นจะได้ปลูกไปพร้อมกับชมวิวที่สวยงามข้างหลัง' (with a painting: raised beds on a hilltop, a farm shed and
//  water tank on the left, a fence, bench and lamp at the back, and the bay with a lighthouse headland behind).
// Kip's garden moves into its own map (zone 'farm', x 2580-2720): 20 raised wooden beds (the same S.plots by index, so saves keep every
// crop), a farm shed, green water tank, wheelbarrow, tomato trellis, fence, bench and lamp, and a 'QUOKKA FARM' sign, on a flat hilltop.
// Behind it the ground runs down to a white beach and the real Water Sea Engine bay, with a headland across the water carrying a lighthouse.
// The ground, trees, sea life and bay are one IslandMap doc (Terrain, Foliage + Tree Engine, Life, Water Sea Engine like Rottnest).
// The camera in the farm looks over the beds to the sea (lower and further back than the island's 45 degrees).
// On Rottnest the old garden becomes the farm gate: a small garden hut with three planted beds at the garden's place
// ('🌱 Enter Quokka Farm'); arrows and Take me there that point at a bed lead to the hut while Kip is on the island.
// Live since 13 Dec 2026 (FARM_LIVE=true, ?nofarm = old island garden); ?farm drops Kip in the farm, ?farmhut keeps him on the island (hut only). window.__FARM.
var FARM_LIVE=true;/* live: Paul, 13 Dec 2026 'ขึ้นเกมได้' */
/* Farm look 2 (Paul, 13 Dec 2026 'ทำเลย อ้างอิงให้เหมือนภาพ impression'): Garden Engine detail on: corrugated tin, gutters to the tank, shed
   interior, potting bench, woodpile, creeper, sleeper beds with brackets, plant labels, straw mulch, grass and pebbles. Look Lab ?farm2. */
var FARM2_LIVE=true;/* live: Paul, 13 Dec 2026 'ขึ้นเกมได้' */const FARM2=FARM2_LIVE||/[?&#]farm2\b/.test(location.search+location.hash);
const FARM={farm2:FARM2,on:((FARM_LIVE&&!/[?&#]nofarm\b/.test(location.search+location.hash))||/[?&#]farm(hut)?\b/.test(location.search+location.hash))&&typeof TRIPS!=='undefined'&&typeof TRIP_ON!=='undefined'&&TRIP_ON,drop:/[?&#]farm2?\b/.test(location.search+location.hash),CX:2650,CZ:0};
window.__FARM=FARM;
if(FARM.on)(()=>{try{
  const k='farm',CX=FARM.CX,CZ=FARM.CZ,T=TRIPS[k]={x1:CX-70,x2:CX+70,z1:-70,z2:70,tour:null,name:'Quokka Farm',title:'Quokka Farm',bg:'#8fbf6a'};
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const ARR=[CX,CZ+8.4];
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:ARR,van:ARR,targets:null,tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CX,CZ+2,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:'Kip’s garden on the hill',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
  /* ---- the farm layout (farm-local units; the yard is flat at y 0) ---- */
  const COLS=5,ROWS=4,SX=2.7,SZ=2.55,BX0=1.2,BZ0=1.4;/* beds grid centre */
  const BED=[];for(let i=0;i<COLS*ROWS;i++){const c=i%COLS,r=(i/COLS)|0;BED.push([BX0+(c-(COLS-1)/2)*SX,BZ0+(r-(ROWS-1)/2)*SZ]);}
  const SHED={x:FARM2?-2.2:-4.0,z:-5.9,w:4.4,d:3.2},TANK={x:FARM2?2.7:.8,z:-6.7,r:.95},BENCH=[9.2,-6.6],LAMP=[11,-6.4],SIGN=[-12.9,8.7],BARROW=[-8.8,-1.6],SCARE=[10.6,3.6];
  /* more beds when an old save has crops past bed 20 (a front row, never on the gate path) */
  const MORE=[[-4.2,7.7],[3.9,7.7],[6.6,7.7],[-6.9,7.7],[9.3,7.7],[-9.6,7.7]];
  const YARD={x1:-12.2,x2:11.8,z1:-7.6,z2:9.8};
  const solids=[];const box2=(x1,z1,x2,z2)=>solids.push([x1,z1,x2,z2]);
  BED.forEach(([x,z])=>box2(x-.98,z-.72,x+.98,z+.72));box2(SHED.x-SHED.w/2-.1,SHED.z-SHED.d/2-.1,SHED.x+SHED.w/2+.1,SHED.z+SHED.d/2+.1);
  const walkL=(lx,lz)=>{if(lx<YARD.x1||lx>YARD.x2||lz<YARD.z1||lz>YARD.z2)return false;for(const s of solids)if(lx>s[0]&&lx<s[2]&&lz>s[1]&&lz<s[3])return false;
    if(Math.hypot(lx-TANK.x,lz-TANK.z)<TANK.r+.25)return false;if(Math.hypot(lx-BENCH[0],lz-BENCH[1])<.9)return false;return true;};
  K.walk=(x,z)=>walkL(x-CX,z-CZ);
  /* ---- the ground: hilltop yard, a slope down to the beach, the bay, and a headland across it ---- */
  const WL=-3.2,N=121;
  /* the bay (Paul's painting): the yard sits on a hill at the bay's west side; the camera looks across the beds to the north-east, the
     water curves round in front with a white beach, and a headland with the lighthouse closes the bay on the far right */
  const BAY={x:40,z:-40,r:32};
  function hAt(lx,lz){/* doc height: >0 land (2 = the yard level), ~0..0.3 beach sand, <0 sea */
    const d=Math.hypot(lx-BAY.x,(lz-BAY.z)*1.05)-BAY.r;/* <0 inside the bay */
    let h;if(d<-1.5)h=Math.max(-2.6,-(-1.5-d)*.16);else if(d<2.5)h=.06+(d+1.5)*.04;/* wet sand to dry sand */else h=Math.min(2,.22+(d-2.5)*.16);
    /* the headland: a rocky arm from the east shore with the lighthouse hill on its tip */
    const seg=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz)));return Math.hypot(px-ax-vx*t,pz-az-vz*t);};
    const ha=seg(lx,lz,62,-10,46,-50);if(ha<9)h=Math.max(h,Math.min(1.6,.12+(9-ha)*.22));
    const hl=Math.hypot(lx-46,lz+55);if(hl<10)h=Math.max(h,Math.min(2.6,.2+(10-hl)*.32));
    /* the hilltop: the yard and a margin stay at full height, then a short bank down */
    {const ex=Math.max(0,-12.2-3-lx,lx-11.8-3),ez=Math.max(0,-7.6-3-lz,lz-9.8-3),e=Math.hypot(ex,ez);if(e<7){const hy=2-e/7*1.9;if(hy>h)h=hy;}}
    /* the open sea beyond the map's north-east corner */
    if(lx<20&&lz<-58)h=Math.min(h,-2.4);
    return h;}
  const hm=h=>h>0?WL+(h>=1.99?3.2:h*1.55):WL+h*.8;
  let I=null,SEA=null;
  TRIP_BUILD[k]=function(G,K){
    const gq=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase();
    const h=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)h.push(+hAt(i-60,j-60).toFixed(3));
    const trees=[];const tr=(kind,x,z,s)=>trees.push({k:kind,x,z,s});
    /* the big shade tree by the shed, gums and peppermints round the yard, island pines and tea trees on the headland */
    tr('gum',-15,-5,1.35);tr('pep',-16,4.5,1.0);tr('gum',-6,-12.5,1.1);tr('pep',15.5,9,.8);tr('teatree',-13.2,11,.55);tr('teatree',15,-9.5,.5);tr('pep',4,-13,.7);
    [[-19,-10],[-22,0],[-24,9],[-28,-6],[-20,14],[-32,4],[-12,-18],[-4,-20],[2,-22],[18,12],[24,8]].forEach(([x,z],i)=>tr(i%3?'teatree':'pep',x,z,.6+(i%4)*.12));
    [[52,-36],[55,-28],[58,-18],[42,-52],[50,-58],[54,-44],[60,-8],[40,-48]].forEach(([x,z],i)=>tr(i%2?'islandpine':'teatree',x,z,.55+(i%3)*.15));
    const doc={v:1,ver:1,town:'farm',name:'Quokka Farm',sea:0,calm:true,keepPools:false,h,paths:[[[0,10],[0,16],[-3,24]]].map(p=>({pts:p,w:1.4,k:'path'})),roads:[],props:[],bld:[],culs:[],biz:[],veh:[],rail:[],
      trees,fol:{tuft:.35,flower:.6,bush:.2,tree:0},life:{gull:4,pelican:1,dolphin:1,boat:0,kayak:0,flock:1,butterfly:5}};
    const grp=new THREE.Group();grp.name='farmmap';grp.position.set(CX,0,CZ);G.add(grp);grp.updateMatrixWorld(true);
    try{FARM.I=I=null;I=IslandMap.create({doc,parent:grp,cs:1,bscale:.75,merge:true,weld:false,lifeNear:gq.startsWith('h')?50:34,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding,heightMap:hm,
      fol:{mix:null,radius:gq.startsWith('l')?16:24,keepOut:(x,z)=>x>YARD.x1-1&&x<YARD.x2+1&&z>YARD.z1-1&&z<YARD.z2+1},lifeScale:gq.startsWith('l')?.15:gq.startsWith('m')?.3:.5,waterLevel:WL,searocks:false});}catch(e){console.error('farm islandmap',e);}
    grp.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh)o.receiveShadow=true;});
    try{const F=I.E&&I.E.fol;if(F&&F.setLayer)['reeds','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});const Tr=I.E&&I.E.terr;if(Tr&&Tr.setLayer){try{Tr.setLayer('pebbles',false);}catch(e){}try{Tr.setLayer('detail',true);}catch(e){}}}catch(e){}
    K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(lx>YARD.x1-2&&lx<YARD.x2+2&&lz>YARD.z1-2&&lz<YARD.z2+2)return 0;try{return I?I.heightAt(lx,lz):0;}catch(e){return 0;}};
    try{if(typeof WaterSea!=='undefined'&&I){SEA=WaterSea.create({renderer,scene,camera,heightAt:(x,z)=>I.heightAt(x-CX,z-CZ),bounds:{x0:CX-60,z0:CZ-60,w:120,h:120},heightRes:[384,384],ground:null,level:WL,run:.2,wetScale:.3,size:120,meshSize:420});
      SEA.mesh.name='seaFarm';SEA.mesh.visible=false;}}catch(e){console.warn('farm sea',e);}
    buildYard(G);
    /* the lighthouse on the headland (Building Kit) */
    try{const LG=new THREE.Group();G.add(LG);const BK=BuildingKit.create({scene:LG,heightAt:(x,z)=>I?I.heightAt(x-CX,z-CZ):0,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding});
      BK.build({x:CX+46,z:CZ-56,rot:.4,style:'lighthouse',w:2.2,d:2.2,floors:3});BK.build({x:CX+49.5,z:CZ-53,rot:.4,w:3.4,d:3,floors:1,style:'cottage',wall:'#f8f6f0',roof:'gable',roofColor:'#c8344a'});LG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('farm lighthouse',e);}
    K.tick=(dt)=>{const t=performance.now()/1000,nt=typeof NIGHT!=='undefined'?NIGHT:0;
      try{E0&&E0.tick(dt,{wind:.5+(typeof wxC!=='undefined'?wxC.wind:.3)*1.5});}catch(e){}
      try{if(FARM.clouds)FARM.clouds.children.forEach(c=>{c.position.x+=c.userData.v*(dt||.016);if(c.position.x>CX+110)c.position.x=CX-70;});}catch(e){}try{I&&I.update(t,camTarget.x-CX,camTarget.z-CZ,{push:[player.x-CX,player.z-CZ],reveal:[player.x-CX,player.z-CZ,2.6],night:nt});}catch(e){}
      try{P&&(P.night=nt,P.update(t));}catch(e){}};
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      TT.push({x:CX,z:CZ+9.4,r:1.6,label:'🚪 Back to Rottnest',act:()=>FARM.leave()});
      TT.push({x:CX+BENCH[0],z:CZ+BENCH[1]+.9,r:1.3,label:'🪑 Sit and enjoy the view',act:()=>{say([{who:'Kip',text:'The sea, the lighthouse, my own little farm. Not bad for a café quokka.'}]);}});};
    FARM.I=I;FARM.SEA=SEA;console.log('FARM built');};
  /* ---- the yard: beds, shed, tank, fence, bench, lamp, sign — every garden piece from the Garden Engine ---- */
  let P=null,Y=null;const BEDG=[];let E0=null;
  const gq=()=>{const l=String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();return l.startsWith('l')?'low':l.startsWith('m')?'medium':'high';};
  function GE(){if(!E0){E0=GARDEN_ENGINE.create({gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding,quality:gq(),detail:FARM2});FARM.E=E0;}return E0;}
  function ensureBeds(){if(!Y)return;const E=GE();BED.forEach(([x,z],i)=>{if(BEDG[i])return;const b=E.bed(1.9,1.36,{seed:i+1,quiet:true,flowers:i%4===1});b.position.set(x,0,z);b.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});Y.add(b);BEDG[i]=b;});}
  function buildYard(G){Y=new THREE.Group();Y.position.set(CX,0,CZ);G.add(Y);const E=GE();
    const L=c=>new THREE.MeshLambertMaterial({color:c});
    const put=(kind,x,z,o,ry)=>{try{const g=E.prop(kind,o||{});g.position.set(x,0,z);if(ry)g.rotation.y=ry;Y.add(g);return g;}catch(e){console.warn('farm '+kind,e);}};
    /* sandy yard ground (the yard sits in a green lawn) */
    {const m=new THREE.Mesh(new THREE.PlaneGeometry(YARD.x2-YARD.x1+.8,YARD.z2-YARD.z1+.8),L('#e2c48e'));m.rotation.x=-Math.PI/2;m.position.set((YARD.x1+YARD.x2)/2,.015,(YARD.z1+YARD.z2)/2);m.receiveShadow=true;
      m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2;m.material.polygonOffsetUnits=-2;Y.add(m);
      const gm=L('#7fb85a');gm.polygonOffset=true;gm.polygonOffsetFactor=-1;gm.polygonOffsetUnits=-1;
      [[0,10.75,26,1.3],[-13.2,1.1,1.5,18],[13,3,1.5,15]].forEach(([x,z,w,d])=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,d),gm);g.rotation.x=-Math.PI/2;g.position.set(x,.018,z);g.receiveShadow=true;Y.add(g);});}
    ensureBeds();
    {const [x,z]=BED[COLS-1];put('trellis',x,z-1.0,{w:1.8,h:1.5});}/* tomato trellis behind the back-right bed */
    put('shed',SHED.x,SHED.z,{w:SHED.w,d:SHED.d,pipeTo:[TANK.x-SHED.x-.5,TANK.z-SHED.z,2.25]});put('tank',TANK.x,TANK.z,{r:TANK.r});put('can',TANK.x+1.25,TANK.z+.9,{},-.6);
    put('barrow',BARROW[0],BARROW[1],{},.5);put('crate',SHED.x-3.3,SHED.z+1.2,{fill:'carrot'},.2);
    [[-.6,1.9],[.2,2.1],[1.0,1.95]].forEach(([a,c],i)=>put('pot',SHED.x+SHED.w/2+a-.4,SHED.z+c,{seed:i*5+1,size:1.2}));
    put('scarecrow',SCARE[0],SCARE[1],{},-.4);
    put('fence',0,0,{lines:[[-12.6,-7.9],[12.4,-7.9],[12.4,10.2],[1.8,10.2]]});put('fence',0,0,{lines:[[-1.8,10.2],[-12.6,10.2]],seed:9});
    put('wall',0,0,{lines:[[-12.8,-8.6],[12.6,-8.6]]});
    put('flowers',0,0,{lines:[[-12.2,10.9],[-2.4,10.9]]});put('flowers',0,0,{lines:[[2.4,10.9],[12,10.9]],seed:4});
    put('flowers',0,0,{lines:[[-13.2,-6.6],[-13.2,9.8]],seed:7});put('flowers',0,0,{lines:[[12.9,-2.6],[12.9,9.8]],seed:8});
    if(FARM2){/* grass at the fence and wall foots, pebbles over the yard (kept off beds, paths and the shed) */
      put('tufts',0,0,{lines:[[-12.3,-7.6],[12.1,-7.6],[12.1,9.9]],seed:31});put('tufts',0,0,{lines:[[-12.3,9.9],[-2.2,9.9]],seed:32});put('tufts',0,0,{lines:[[2.2,9.9],[12.1,9.9]],seed:33});
      put('pebbles',0,0,{box:[YARD.x1,YARD.z1,YARD.x2,YARD.z2],n:gq()==='low'?60:140,seed:34,skip:(x,z)=>solids.some(q=>x>q[0]-.2&&x<q[2]+.2&&z>q[1]-.2&&z<q[3]+.2)||Math.abs(x)<.8&&z>6||[-1.15,1.4,3.95,6.5,-3.7].some(r=>Math.abs(z-r)<.6)});}
    put('patio',9,-5.6,{w:6.4,d:4.2});put('easel',6.8,-5.2,{},-.5);
    /* walkways (Paul, 13 Dec 2026: 'พื้นให้มี item เป็นทางเดินคือ แผ่นไม้ อิฐ'): a brick path in from the gate and past the shed door, timber boardwalks between the bed rows */
    put('path',0,0,{pts:[[0,10.7],[0,6.5]],w:1.2,style:'brick'});put('path',0,0,{pts:[[-9.4,-3.7],[5.2,-3.7]],w:.9,style:'brick',seed:3});
    [-1.15,1.4,3.95,6.5].forEach((z,i)=>put('path',0,0,{pts:[[-5.6,z],[8.1,z]],w:i===3?.9:1.0,style:'plank',seed:20+i}));put('arch',5.3,-5.4,{w:1.7,h:2,flower:'#b48ae6'},Math.PI/2);
    /* bench, lamp, sign, tap from the Props Engine */
    try{const PG=new THREE.Group();Y.add(PG);P=PropsEngine.create({scene:PG,heightAt:()=>0,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding});
      try{P.add('bench',BENCH[0],BENCH[1],{rot:0});}catch(e){}try{P.add('lamp',LAMP[0],LAMP[1]);}catch(e){}
      try{P.add('tap',TANK.x+1.0,TANK.z+.2);}catch(e){}try{P.add('rock',-11.2,8.6,{scale:1.4});}catch(e){}
      PG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('farm props',e);}
    /* the farm sign (Paul, 13 Dec 2026, from his farm-sign board: a cut-metal sign hanging from a timber post), left of the yard so it never hides the Quokka Shed */
    try{const S2=DECOKIT.create({gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding}).build('signhang','#26262a',{text:'QUOKKA FARM',sub:'EST. 2026',top:'ROTTNEST ISLAND'});S2.position.set(SIGN[0],0,SIGN[1]);S2.rotation.y=.55;S2.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});Y.add(S2);FARM.sign=S2;}catch(e){console.warn('farm sign',e);}
    /* clouds in the sky over the bay (the painting) */
    {const CL=new THREE.Group();CL.name='farmClouds';G.add(CL);const n=gq()==='low'?3:5;for(let i=0;i<n;i++){const c=E.prop('cloud',{w:16+i*3,seed:i*11+2,ink:false});
        c.position.set(CX+10+i*30-(i%2)*14,10+(i%3)*4,CZ-165-(i%2)*25);c.rotation.y=-.45;c.traverse(o=>{o.castShadow=false;o.receiveShadow=false;o.__pxSkip=1;if(o.material){o.material=o.material.clone();o.material.fog=false;if(o.material.emissive)o.material.emissive.set('#5e6672');}});c.userData.v=.6+i*.15;CL.add(c);}
      FARM.clouds=CL;}
    Y.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}
  /* ---- 3D crops in the farm beds (Garden Engine): every CROPS kind, 3 stages; the sprites hide here ---- */
  const C3={};let loaded=false;
  function crop3d(i){const p=PLOTS[i];if(!p)return;const st=S.plots&&S.plots[i];const C=st&&CROPS[st.k];if(st&&!C)return;const ready=st&&st.g>=C.days;const stage=!st?-1:ready?2:st.g===0?0:1;
    const E=GE();const key=st?st.k+stage+'|'+E.quality:'';const bed=BEDG[i];
    if(bed&&bed.setWet){const spr=S.unlock&&S.unlock.sprinkler;bed.setWet(!!(st&&(st.w||ready||spr)));}
    if(p.sprite3dKey===key&&(C3[i]||!st))return;const was=p.sprite3dKey;p.sprite3dKey=key;if(C3[i]){scene.remove(C3[i]);C3[i]=null;}if(!st)return;
    const grow=loaded&&was!==undefined&&String(was).split('|')[0]!==key.split('|')[0];
    const g=E.crop(st.k,stage,{seed:i*97+3,tree:!!C.tree,col:C.col,grow});g.position.set(p.x,bed?bed.soilY:.27,p.z);g.traverse(o=>{o.__pxSkip=1;});scene.add(g);C3[i]=g;}
  function crops3d(){if(!moved)return;if(E0&&E0.quality!==gq())E0.setQuality(gq());ensureBeds();
    for(let i=0;i<PLOTS.length;i++){try{const p=PLOTS[i];if(i<BED.length){crop3d(i);if(p.plant)p.plant.visible=false;if(p.spark)p.spark.visible=false;if(p.soil)p.soil.visible=false;}}catch(e){console.warn('farm crop',i,e);}}loaded=true;}
  {const _rp=refreshPlots;refreshPlots=function(){const r=_rp.apply(this,arguments);try{crops3d();}catch(e){}return r;};}
  /* harvest: the crop bounces out of the bed before the plot empties */
  {const _h=harvest;harvest=function(i){try{if(moved&&C3[i]&&E0){const g=C3[i];C3[i]=null;PLOTS[i].sprite3dKey='';E0.pop(g);}}catch(e){}return _h.apply(this,arguments);};}
  FARM.crops3d=crops3d;FARM.C3=C3;FARM.BEDG=BEDG;
  /* ---- the sea pre-pass (like the town maps): the old water layers hide while the camera is in the farm ---- */
  const OLDW=()=>[typeof water!=='undefined'?water:null,typeof sparkWater!=='undefined'?sparkWater:null,typeof shore!=='undefined'?shore:null,typeof foam!=='undefined'?foam:null,typeof waves!=='undefined'?waves:null,typeof SEA3!=='undefined'?SEA3.sea:null].filter(Boolean);
  const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();let seaOn=false;
  function pre(){let on=false;try{on=zoneOf(camTarget.x)===k&&!!SEA;}catch(e){}
    if(on!==seaOn){if(SEA)SEA.mesh.visible=on;OLDW().forEach(o=>{if(on){if(o.__fmv===undefined)o.__fmv=o.visible;o.visible=false;}else if(o.__fmv!==undefined){o.visible=o.__fmv;o.__fmv=undefined;}});seaOn=on;}
    if(!on)return;OLDW().forEach(o=>{o.visible=false;});try{scene.fog.near=48;scene.fog.far=200;camera.far=Math.max(camera.far,260);camera.updateProjectionMatrix();}catch(e){}/* clear air over the bay */
    try{sd.copy(sun.position).sub(sun.target.position);sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);SEA.setSun(sd,sc,sk);}catch(e){}
    SEA.mesh.position.set(Math.round(camTarget.x),0,Math.round(camTarget.z));SEA.pre(performance.now()/1000);}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){}};})();
  /* ---- the farm camera: over the beds to the bay (Paul's painting) ---- */
  const CAM={off:new THREE.Vector3(-4,9.5,17),look:new THREE.Vector3(1.5,3.6,-9.5),tz:6};FARM.CAM=CAM;const ct=new THREE.Vector3();
  const _uc=updateCamera;updateCamera=function(dt,snap){_uc.apply(this,arguments);let z;try{z=zoneOf(player.x);}catch(e){return;}if(z!==k||overlay==='title'||overlay==='slots')return;
    const tx=CX+(player.x-CX)*.6,tz=CZ+2+(player.z-CZ-2)*.8,zz=Math.max(.75,Math.min(1.5,typeof zm!=='undefined'?zm:1));
    ct.set(tx,0,tz);if(!FARM.ct||snap)FARM.ct=ct.clone();else FARM.ct.lerp(ct,1-Math.exp(-(dt||.016)*4));
    /* the ⟲ ⟳ camera buttons (Paul, 13 Dec 2026): the painting view turns round Kip by the game's yaw, the same way as on Rottnest */
    const a=typeof yaw!=='undefined'?yaw:0,ca=Math.cos(a),sa=Math.sin(a),R=(x,z)=>[x*ca+z*sa,-x*sa+z*ca],T=CAM.tz||0;
    const [ox,oz]=R(CAM.off.x*zz,T+CAM.off.z*zz),[lx,lz]=R(CAM.look.x,T+CAM.look.z);
    camera.position.set(FARM.ct.x+ox,CAM.off.y*zz,FARM.ct.z+oz);camera.lookAt(FARM.ct.x+lx,CAM.look.y,FARM.ct.z+lz);};
  /* ---- the garden moves in: the same plots by index, now on the farm beds ---- */
  let moved=false;
  function relocate(){if(moved)return true;if(typeof PLOTS==='undefined'||!PLOTS.length)return false;
    try{if(typeof ISL!=='undefined'&&!ISL.done)return false;}catch(e){}
    if(typeof GARDEN_MEADOW!=='undefined'&&GARDEN_MEADOW.on&&!GARDEN_MEADOW.to&&performance.now()<60000)return false;
    const g=typeof GARDEN!=='undefined'?{x1:GARDEN.x1,x2:GARDEN.x2,z1:GARDEN.z1,z2:GARDEN.z2}:null;FARM.oldGarden=g;
    /* the island beds: hide their wood and soil, free their colliders */
    if(g){const inG=(x,z)=>x>g.x1-.3&&x<g.x2+.3&&z>g.z1-.3&&z<g.z2+.3;
      scene.children.forEach(o=>{if(!o.isMesh||!inG(o.position.x,o.position.z))return;if(o.material===bedMat||PLOTS.some(p=>p.soil===o||p.spark===o)){if(PLOTS.some(p=>p.soil===o||p.spark===o))return;o.visible=false;o.__farmHid=1;}});
      for(let i=colliders.length-1;i>=0;i--){const c=colliders[i];if(c.x1>1e7)continue;if(c.x2-c.x1<1.3&&c.z2-c.z1<1.3&&inG((c.x1+c.x2)/2,(c.z1+c.z2)/2))colliders.splice(i,1);}}
    PLOTS.forEach(p=>{['plant','drop'].forEach(q=>{if(p[q]){scene.remove(p[q]);const bi=BB.indexOf(p[q]);if(bi>=0)BB.splice(bi,1);p[q]=null;}});p.key=undefined;});
    while(PLOTS.length<BED.length){const p={x:0,z:0};const s=new THREE.Mesh(new THREE.PlaneGeometry(.88,.98),soilDry);s.rotation.x=-Math.PI/2;s.receiveShadow=true;scene.add(s);p.soil=s;
      p.spark=spriteMesh([iconCanvas('spark')],.4,.4,{basic:true,shadow:false});p.spark.visible=false;scene.add(p.spark);PLOTS.push(p);}
    moved=true;migrate();
    if(g)try{GARDEN.x1=CX+YARD.x1;GARDEN.x2=CX+YARD.x2;GARDEN.z1=CZ+YARD.z1;GARDEN.z2=CZ+YARD.z2;}catch(e){}
    try{refreshPlots();}catch(e){}buildHut(g);console.log('FARM: garden moved in, '+PLOTS.length+' beds');return true;}
  /* every crop in the save keeps its bed: plots past the farm's beds move into free beds (or a new front-row bed); nothing is dropped */
  function place(){PLOTS.forEach((p,i)=>{if(i<BED.length){const b=BED[i];p.x=CX+b[0];p.z=CZ+b[1];if(p.soil){p.soil.position.set(p.x,.25,p.z);p.soil.scale.set(1.9,1.3,1);}if(p.spark)p.spark.position.set(p.x,1.75,p.z+.1);}
      else{p.x=p.z=1e5;if(p.soil)p.soil.visible=false;if(p.spark)p.spark.visible=false;}});}
  function migrate(){if(!moved)return;try{if(S&&Array.isArray(S.plots)){for(let i=BED.length;i<S.plots.length;i++){const st=S.plots[i];if(!st)continue;let j=-1;for(let q=0;q<BED.length;q++)if(!S.plots[q]){j=q;break;}
        if(j<0&&MORE.length){const m=MORE.shift();BED.push(m);solids.push([m[0]-.98,m[1]-.72,m[0]+.98,m[1]+.72]);j=BED.length-1;if(j===i)continue;}
        if(j<0)continue;/* no room: the crop stays in the save untouched */S.plots[j]=st;S.plots[i]=null;FARM.migrated=(FARM.migrated||0)+1;}
      while(S.plots.length<Math.max(PLOTS.length,BED.length))S.plots.push(null);}}catch(e){console.warn('farm migrate',e);}
    while(PLOTS.length<BED.length){const p={x:0,z:0};const s=new THREE.Mesh(new THREE.PlaneGeometry(.88,.98),soilDry);s.rotation.x=-Math.PI/2;scene.add(s);p.soil=s;p.spark=spriteMesh([iconCanvas('spark')],.4,.4,{basic:true,shadow:false});p.spark.visible=false;scene.add(p.spark);PLOTS.push(p);}
    place();ensureBeds();}
  FARM.migrate=migrate;
  {const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{migrate();refreshPlots();}catch(e){}return r;};}
  (function wait(){if(!relocate())setTimeout(wait,700);})();
  /* ---- on Rottnest: the garden hut at the old garden, with three small planted beds ---- */
  function buildHut(g){if(!g)return;let hx=(g.x1+g.x2)/2,hz=(g.z1+g.z2)/2;
    /* Paul, 14 Dec 2026 'ย้ายบ้านขึ้นไปทางซ้ายไม่ให้วางขวางทางเดิน': the hut + its two beds (about 7.4 x 3 incl. a margin) must not stand on a builder road or path;
       search outwards, preferring up and to the left on screen (the scene is mirrored, so screen-left is +x, up is -z) */
    try{const onR=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.6);}catch(e){return false;}},land=(x,z)=>{try{return !IBMAP.landD||IBMAP.landD(x,z)>2.5;}catch(e){return true;}};
      const ok=(x,z)=>{for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){const px=x+i*.95,pz=z-.6+j*.8;if(onR(px,pz)||!land(px,pz))return false;}return true;};
      if(!ok(hx,hz)){let best=null,bs=1e9;for(let r=1;r<=16;r+=.75)for(let a=0;a<24;a++){const t=a/24*6.2832,dx=Math.cos(t)*r,dz=Math.sin(t)*r,x=hx+dx,z=hz+dz;if(!ok(x,z))continue;const sc=r-dx*.3+dz*.3;if(sc<bs){bs=sc;best=[x,z];}}
        if(best){FARM.hutMoved=[+(best[0]-hx).toFixed(2),+(best[1]-hz).toFixed(2)];hx=best[0];hz=best[1];}}}catch(e){}
    FARM.HUT={x:hx,z:hz+1.6};
    const H=new THREE.Group();let hy=0;try{hy=groundY(hx,hz-.6);if(!isFinite(hy))hy=0;}catch(e){}H.position.set(hx,hy,hz-.6);H.__islKeep=1;scene.add(H);
    const L=c=>new THREE.MeshLambertMaterial({color:c});const bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;H.add(m);return m;};
    try{const E=GE();const sh=E.prop('shed',{w:3,d:2.2,h:2.1,door:1.1,shelf:false});H.add(sh);[-2.6,2.6].forEach((ox,i)=>{const b=E.bed(1.4,1,{seed:30+i,quiet:true});b.position.set(ox,0,.6);H.add(b);const c=E.crop(i?'tom':'lettuce',2,{w:1.1,d:.7,sparkle:false,seed:i+4});c.position.set(ox,b.soilY,.6);H.add(c);});}
    catch(e){console.warn('farm hut',e);bx(3,2.1,2.2,'#c8935a',0,1.05,0);}
    const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#7a4a24';x.fillRect(0,0,256,64);x.fillStyle='#fff3d6';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('QUOKKA FARM',128,34);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(0,2.0,1.2);H.add(sg);
    H.traverse(o=>{o.__pxSkip=1;});try{col(hx-1.6,hz-.6-1.15,hx+1.6,hz-.6+1.15);}catch(e){}FARM.hut=H;
    try{if(MIR)sg.scale.x=-1;}catch(e){}}
  /* ---- in and out ---- */
  FARM.enter=function(){if(transit||VISIT)return;try{FARM.prevYaw=yawT;yawT=yaw=0;}catch(e){}try{tripEnsure(k);}catch(e){}transit=true;fadeTarget=.95;
    setTimeout(()=>{player.bike=false;player.carry=null;player.lying=false;player.x=ARR[0];player.z=ARR[1];try{player.mesh.position.set(player.x,0,player.z);}catch(e){}FARM.ct=null;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;
      S.seenZ=S.seenZ||{};S.seenZ[k]=1;toast('🌱 Quokka Farm',2.2);},700);};
  FARM.leave=function(){if(transit||VISIT)return;try{if(FARM.prevYaw!=null){yawT=yaw=FARM.prevYaw;FARM.prevYaw=null;}}catch(e){}const P0=FARM.HUT||{x:-30,z:4};transit=true;fadeTarget=.95;
    setTimeout(()=>{player.x=P0.x;player.z=P0.z+.6;try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}updateCamera(0,true);fadeTarget=0;transit=false;},700);};
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(FARM.HUT&&zoneOf(player.x)==='island'&&Math.hypot(player.x-FARM.HUT.x,player.z-FARM.HUT.z)<6)
    TT.push({x:FARM.HUT.x,z:FARM.HUT.z,r:1.8,label:'🌱 Enter Quokka Farm',act:()=>FARM.enter()});}catch(e){}return TT;};
  /* ---- arrows: a bed seen from Rottnest is the hut ---- */
  const toHut=r=>{try{if(r&&FARM.HUT&&zoneOf(r.x)===k&&zoneOf(player.x)!==k)return{x:FARM.HUT.x,z:FARM.HUT.z,label:'Quokka Farm · '+(r.label||'garden')};}catch(e){}return r;};
  ['questTarget','stepTarget','sqTarget','storyTarget'].forEach(n=>{try{const f=eval(n);if(typeof f!=='function')return;const w=function(){return toHut(f.apply(this,arguments));};eval(n+'=w');}catch(e){}});
  (function go(){if(!FARM.drop)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&moved&&!FARM.went){FARM.went=1;FARM.enter();return;}}catch(e){}setTimeout(go,800);})();
}catch(e){console.error('farm',e);}})();
