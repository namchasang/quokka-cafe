// ---------- Edge maps (Look Lab ?edges; Paul, 13 Dec 2026, plan claude/quokka-cafe-map-expansion-plan.md) ----------
// Small engine-built maps joined to the main maps by edge gates (part 188-edges-look-lab):
//   srps  Serpentine · Park Entrance (south of the falls camp): creek with a footbridge and stepping stones, car park, ranger station,
//         camp park with powered sites. Junior Ranger card (4 stamps across both Serpentine maps), creek fishing, canoe paddle.
//   bsalt Brick Town · Salt Lake (east of Brick Town): a pink-white salt pan, land-yacht club, land yachts sailing across the crust.
//         Land-yacht race (3 a real day), salt crystals (5 spots, once a real day each), sunset bench.
//   bdig  Brick Town · Old Diggings (south of Brick Town): red ridges, mullock mounds, timber windlass shafts, a tin miner's hut and
//         a rusty ute. Fossicking at 6 spots (once a real day each; the gold pan from the Hardware doubles gold).
// All Look Lab: EDGES_LIVE=false in part 188-edges-look-lab (?edges, ?edge=<id> drops Kip there).
if(typeof EDGES!=='undefined'&&EDGES.on)(()=>{try{
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const pay=(n,why)=>{S.coins=(S.coins||0)+n;try{save();}catch(e){}toast('+'+n+' coins · '+why,2.6);};
  const reg=(m)=>{try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'free',status:EDGES.live?'live':'lab',lab:'?edge='+m.id,soon:m.name.en+' opens soon',unlock:'always'},m));}catch(e){}};
  const near=(C,lx,lz,r)=>Math.hypot(player.x-C.CX-lx,player.z-lz)<(r||2);

  /* ======================= Serpentine · Park Entrance ======================= */
  {const cz=lx=>-10+3*Math.sin(lx*.06);/* the creek's line */
    const CAR={x1:-32,x2:-8,z1:8,z2:26},CAMP={x:27,z:26},RANGER={x:13,z:6};
    const inCar=(x,z)=>x>CAR.x1-1&&x<CAR.x2+1&&z>CAR.z1-1&&z<CAR.z2+1;
    const C=EDGEMAP.make({id:'srps',cx:2990,half:50,title:'Serpentine · Park Entrance',eb:'National park entrance · creek and camp park',bg:'#5e7a3a',sea:true,WL:-1.4,
      palette:{g0:'#5f7a3a',g1:'#6e8a44',g2:'#7a924c',g3:'#8a9a56',g4:'#96a25e',dry:'#a89a62',dirt:'#7a5a3a',rock:'#8a8378',path:'#b49a72',pathE:'#9a805a',gravel:'#a89a84'},
      arrive:[-14,20],
      hAt:(lx,lz)=>{const d=Math.abs(lz-cz(lx));let h=2+.5*Math.sin(lx*.07)*Math.cos(lz*.05)+(lz<-20?(-20-lz)*.06:0);
        if(d<3.2)h=-1.1+d*.12;else if(d<7)h=Math.min(h,.1+(d-3.2)/3.8*1.9);if(inCar(lx,lz)||Math.hypot(lx-CAMP.x,lz-CAMP.z)<11)h=2;return h;},
      flat:(lx,lz)=>inCar(lx,lz),
      paths:[{pts:[[0,48],[0,34],[-8,24]],w:3,kind:'gravel'},{pts:[[-8,18],[0,8],[0,-3]],w:1.8},{pts:[[0,-17],[0,-30],[2,-44]],w:1.6},{pts:[[0,8],[14,10],[24,20]],w:1.8},{pts:[[6,-6],[20,-8],[34,-12]],w:1.2}],
      trees:(()=>{const t=[];const add=(k,x,z,s)=>t.push({k,x,z,s});let sd=7;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
        for(let i=0;i<70;i++){const x=-46+r()*92,z=-46+r()*92;if(inCar(x,z)||Math.abs(z-cz(x))<6||Math.abs(x)<4||Math.hypot(x-CAMP.x,z-CAMP.z)<13||Math.hypot(x-RANGER.x,z-RANGER.z)<6)continue;add(i%5?'gum':'pep',x,z,.8+r()*.5);}
        for(let i=0;i<18;i++){const x=-44+r()*88,z=cz(0)+(r()<.5?-1:1)*(7.5+r()*3);add(i%3?'teatree':'wattle',x,z,.6+r()*.3);}return t;})(),
      fol:{tuft:.6,flower:.35,bush:.4,tree:0},life:{gull:0,butterfly:6,flock:2,kangaroo:2},
      keepOut:(x,z)=>inCar(x,z)||Math.hypot(x-CAMP.x,z-CAMP.z)<11||Math.abs(x)<3.5&&z>-46,
      build:(R,C)=>{const B=C.bx;
        /* footbridge over the creek and stepping stones downstream */
        const bz1=cz(0)-6.5,bz2=cz(0)+6.5;{const m=C.planks(3.2,bz2-bz1,'#a8804e','#6e4e2e');B(R,3.2,.2,bz2-bz1,m,0,.1,(bz1+bz2)/2);
          [-1.55,1.55].forEach(x=>{B(R,.1,.1,bz2-bz1,'#6e4e2e',x,.9,(bz1+bz2)/2);for(let z=bz1;z<=bz2;z+=1.6)B(R,.1,.85,.1,'#6e4e2e',x,.45,z);});C.deck(-1.6,bz1,1.6,bz2,.2);}
        for(let i=0;i<7;i++){const x=16+i*1.25,z=cz(x)-3.6+i*1.2;C.cy(R,.5,.5,'#9a958a',x,-.95,z,.6);C.deck(x-.45,z-.45,x+.45,z+.45,-.7);}
        /* car park: bitumen with white bays, parked cars */
        {const w=CAR.x2-CAR.x1,d=CAR.z2-CAR.z1;const t=C.tex(256,256,(x)=>{x.fillStyle='#5a5c60';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;x.fillRect(Math.random()*256,Math.random()*256,2,2);}
            x.fillStyle='#e8e8e2';for(let i=0;i<=8;i++){x.fillRect(i*32-1,0,3,70);x.fillRect(i*32-1,186,3,70);}});
          C.plane(R,w,d,new THREE.MeshLambertMaterial({map:t}),(CAR.x1+CAR.x2)/2,.03,(CAR.z1+CAR.z2)/2);
          [['sedan',-30,10.5],['ute',-24,10.5],['campervan',-15,10.5],['suv',-27,23.5],['hatch',-12,23.5]].forEach(([k,x,z],i)=>{C.veh(k,x+1.5,z,{rot:i<3?Math.PI/2:-Math.PI/2});C.solid(x,z-2.3,x+3,z+2.3);});}
        /* ranger station, park sign, picnic shelter */
        C.bld({x:RANGER.x,z:RANGER.z,rot:Math.PI,w:6,d:5,floors:1,style:'cottage',wall:'#c9b48c',roof:'gable',roofColor:'#4d6a4a',verandah:true,sign:'RANGER STATION'});
        C.prop('sign',4,40,{text:['SERPENTINE','NATIONAL PARK'],rot:.2,w:2.4});C.prop('sign',-6,-1,{text:['FALLS TRACK','UP THE CREEK'],rot:-.3});
        [[-4,4],[6,2],[-20,4]].forEach(([x,z])=>C.prop('bench',x,z,{rot:0}));[[-6,30],[6,30],[-30,4],[-10,4]].forEach(([x,z])=>C.prop('lamp',x,z));
        /* camp park: the Camp Kit camp, two caravans, a powered-site post row */
        try{const CK=CAMPKIT_ENGINE.create({gammaOut:true,sign:'Park Entrance Camp',camera});CK.root.position.set(CAMP.x,0,CAMP.z);CK.root.scale.setScalar(.6);R.add(CK.root);C.CK=CK;
          CK.solids.forEach(([x,z,r])=>{const X=CAMP.x+x*.6,Z=CAMP.z+z*.6,rr=r*.6;C.solid(X-rr,Z-rr,X+rr,Z+rr);});}catch(e){console.warn('srps camp',e);}
        [['caravan',38,14,.3],['caravan',40,32,-.4]].forEach(([k,x,z,r])=>{C.veh(k,x,z,{rot:r});C.solid(x-2.6,z-1.6,x+2.6,z+1.6);});
        for(let i=0;i<4;i++){const x=34+i*2.6;B(R,.3,.9,.3,'#d8d2c2',x,.45,22);B(R,.32,.18,.32,'#2f6a4a',x,.95,22);}
        /* hire canoes pulled up on the bank */
        [[-8,cz(-8)+4.6],[-5.5,cz(-5.5)+4.8]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,C.gH(x,z)+.15,z);g.rotation.y=.2+i*.3;R.add(g);const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),L2(i?'#e8732a':'#2f8ac8'));m.scale.set(2,.3,.45);g.add(m);});
      },
      targets:(TT,C)=>{const jr=S.jr||{};
        TT.push({x:C.CX+RANGER.x,z:RANGER.z+3.2,r:1.8,label:jr.on?(jr.done?'🌿 Ranger Wren · thanks again':'🌿 Junior Ranger card'):'🌿 Talk to Ranger Wren',act:ranger});
        TT.push({x:C.CX-8,z:cz(-8)+3.6,r:1.6,label:'🛶 Paddle the creek',act:()=>{transit=true;fadeTarget=.95;setTimeout(()=>{S.time+=20;fadeTarget=0;transit=false;say([{who:'Kip',text:'Up past the paperbarks and back. A cormorant followed me the whole way.'}]);},900);}});
        TT.push({x:C.CX+12,z:cz(12)+3.4,r:1.5,label:'🎣 Cast a line in the creek',act:()=>{stamp('creek');try{startFishing({name:'the park creek',river:true,x:C.CX+12,z:cz(12)+3.4});}catch(e){}}});},
      tick:(dt,t,C)=>{try{C.CK&&C.CK.tick(dt,typeof NIGHT!=='undefined'?NIGHT:0,camera);}catch(e){}if(zoneOf(player.x)==='srps'&&Math.abs(player.x-C.CX)<1.6&&Math.abs(player.z-cz(0))<5)stamp('bridge');}});
    function L2(c){return new THREE.MeshLambertMaterial({color:c});}
    const STAMPS=[['ranger','Meet Ranger Wren'],['bridge','Cross the creek footbridge'],['creek','Cast a line in the park creek'],['falls','See Serpentine Falls (north gate)']];
    function stamp(id){const jr=S.jr;if(!jr||!jr.on||jr.done||jr.st[id])return;jr.st[id]=1;toast('🌿 Junior Ranger stamp: '+STAMPS.find(s=>s[0]===id)[1],2.4);
      if(STAMPS.every(s=>jr.st[s[0]])){jr.done=1;setTimeout(()=>{say([{who:'Ranger Wren',text:'Four stamps! Junior Ranger Kip, the park is proud of you. Here, a little something for the café tip jar.'}]);pay(rw(60),'Junior Ranger badge');},1400);}try{save();}catch(e){}}
    function ranger(){S.jr=S.jr||{on:0,st:{}};const jr=S.jr;
      if(!jr.on){jr.on=1;say([{who:'Ranger Wren',text:'G’day! Welcome to the park. Want to be a Junior Ranger? Collect four stamps on this card.'},
          {who:'Ranger Wren',text:STAMPS.slice(1).map(s=>'• '+s[1]).join('\n')}]);stamp('ranger');return;}
      if(jr.done){say([{who:'Ranger Wren',text:'Junior Ranger Kip! Watch for black cockatoos up the track this afternoon.'}]);return;}
      say([{who:'Ranger Wren',text:'Your card so far:\n'+STAMPS.map(s=>(jr.st[s[0]]?'✅ ':'⬜ ')+s[1]).join('\n')}]);}
    /* the falls stamp: being in the falls camp with the card */
    setInterval(()=>{try{if(running&&zoneOf(player.x)==='srp')stamp('falls');}catch(e){}},1500);
    reg({id:'srps',zone:'srps',region:'hills',parent:'srp',name:{en:'Serpentine · Park Entrance',th:'ทางเข้าอุทยานเซอร์เพนไทน์'},engines:['islandmap','terrain','foliage','trees','life','sea','building','campkit','vehicle','props'],gates:[]});
    EDGES.link('srp','s','srps','n',{pb:[2990,-42.5],la:'Park Entrance',lb:'Serpentine Falls'});
    EDGES.srps=C;}

  /* ======================= Brick Town · Salt Lake ======================= */
  {const LAKE={x:4,z:-6,rx:30,rz:22};const inLake=(x,z,m)=>((x-LAKE.x)/(LAKE.rx+(m||0)))**2+((z-LAKE.z)/(LAKE.rz+(m||0)))**2<1;
    const CRY=[[-14,-14],[10,-20],[22,-4],[-4,2],[14,8]];const YACHTS=[];
    const C=EDGEMAP.make({id:'bsalt',cx:3150,half:50,title:'Brick Town · Salt Lake',eb:'A salt pan east of town',bg:'#e6c8c0',
      palette:{g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',sandW:'#b8643c',sand:'#c86a3e',sandB:'#b85a32',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'},
      terrain:{sandAt:(x,z)=>{const n=Math.sin(x*.11+z*.07)*.5+Math.sin(x*.23-z*.19)*.3;return Math.max(0,Math.min(1,.75+n*.5));}},
      arrive:[-40,30],
      hAt:(lx,lz)=>inLake(lx,lz,4)?2:2+Math.min(1.6,(((lx-LAKE.x)/(LAKE.rx+4))**2+((lz-LAKE.z)/(LAKE.rz+4))**2-1)*1.4)+.25*Math.sin(lx*.13)*Math.sin(lz*.11),
      paths:[{pts:[[-46,30],[-30,26],[-20,20]],w:2,kind:'gravel'},{pts:[[-20,20],[24,26],[36,18]],w:1.4,kind:'gravel'}],
      trees:(()=>{const t=[];let sd=17;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let i=0;i<46;i++){const x=-46+r()*92,z=-46+r()*92;if(inLake(x,z,6))continue;t.push({k:i%3?'saltbush':'gum',x,z,s:.6+r()*.4});}return t;})(),
      fol:{tuft:.35,flower:.1,bush:.25,tree:0},life:{butterfly:2,kangaroo:3,flock:1},
      keepOut:(x,z)=>inLake(x,z,3),
      build:(R,C)=>{/* the salt crust: pink at the rim fading to white, with a crackle pattern */
        const t=C.tex(512,512,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,40,w/2,h/2,w/2);g.addColorStop(0,'#fbf8f4');g.addColorStop(.7,'#f4e6e4');g.addColorStop(1,'#e6b8b8');x.fillStyle=g;x.fillRect(0,0,w,h);
          x.strokeStyle='rgba(180,160,160,.35)';x.lineWidth=1.5;for(let i=0;i<160;i++){let px=Math.random()*w,py=Math.random()*h;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){px+=(Math.random()-.5)*60;py+=(Math.random()-.5)*60;x.lineTo(px,py);}x.stroke();}});
        const m=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshLambertMaterial({map:t}));m.scale.set(LAKE.rx,LAKE.rz,1);m.rotation.x=-Math.PI/2;m.position.set(LAKE.x,.03,LAKE.z);m.receiveShadow=true;R.add(m);
        C.bld({x:-26,z:16,rot:0,w:7,d:5,floors:1,style:'heritage',wall:'#e8d2a8',roof:'gable',roofColor:'#9aa0a6',sign:'LAND YACHT CLUB'});
        C.prop('sign',-34,26,{text:['SALT LAKE','LAND YACHTS'],rot:.3});C.prop('bench',30,24,{rot:-.4});C.prop('flagpole',-20,12);
        /* land yachts: a three-wheeled frame with a sail, sailing ovals on the crust */
        const yacht=(col)=>{const g=new THREE.Group();const fm=new THREE.MeshLambertMaterial({color:'#3a3f46'});const b=(w,h,d,c,x,y,z)=>C.bx(g,w,h,d,c,x,y,z);
          b(3,.12,.16,fm,0,.5,0);b(.16,.12,2.2,fm,-1,.5,0);[[1.5,0],[-1,-1.05],[-1,1.05]].forEach(([x,z])=>C.cy(g,.28,.12,'#222',x,.28,z).rotation.x=Math.PI/2);
          C.cy(g,.05,3.6,'#ddd',0.2,2.3,0);const sl=new THREE.Shape();sl.moveTo(0,0);sl.lineTo(0,3.3);sl.lineTo(-1.8,0);const s=new THREE.Mesh(new THREE.ShapeGeometry(sl),new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide}));s.position.set(.15,.6,0);s.rotation.y=Math.PI/2;g.add(s);return g;};
        ['#e8402e','#2f8ac8','#f2c230'].forEach((c,i)=>{const g=yacht(c);R.add(g);YACHTS.push({g,ph:i*2.1,rx:LAKE.rx*.6-i*3,rz:LAKE.rz*.55-i*2,sp:.12+i*.025});});
        CRY.forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,.05,z);R.add(g);for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.18+Math.random()*.12),new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#6a5a5a'}));c.position.set((Math.random()-.5)*.6,.15,(Math.random()-.5)*.6);c.scale.y=1.6;g.add(c);}C['cry'+x+z]=g;});},
      tick:(dt,t,C)=>{YACHTS.forEach(y=>{const a=t*y.sp+y.ph,x=LAKE.x+Math.cos(a)*y.rx,z=LAKE.z+Math.sin(a)*y.rz;y.g.position.set(x,0,z);y.g.rotation.y=-a-Math.PI/2+Math.PI;});
        const sl=S.salt||{};CRY.forEach(([x,z])=>{const g=C['cry'+x+z];if(g)g.visible=sl['c'+x+z]!==RD();});},
      targets:(TT,C)=>{TT.push({x:C.CX-26,z:19.4,r:1.8,label:'⛵ Land-yacht race',act:race});
        const sl=S.salt||{};CRY.forEach(([x,z])=>{if(sl['c'+x+z]!==RD())TT.push({x:C.CX+x,z,r:1.3,label:'💎 Salt crystals',act:()=>{S.salt=S.salt||{};S.salt['c'+x+z]=RD();S.salt.n=(S.salt.n||0)+1;toast('💎 Salt crystals ('+S.salt.n+')',2);pay(rw(6),'salt crystals');}});});
        TT.push({x:C.CX+30,z:25,r:1.5,label:'🌅 Sit and watch the salt lake',act:()=>say([{who:'Kip',text:'The whole lake turns pink at sunset. Like a strawberry milkshake the size of a town.'}])});}});
    function race(){S.salt=S.salt||{};const d=RD();if(S.salt.rd!==d){S.salt.rd=d;S.salt.rn=0;}if(S.salt.rn>=3){say([{who:'Club captain',text:'Three races a day, mate. The wind needs a rest too.'}]);return;}
      S.salt.rn++;transit=true;fadeTarget=.95;toast('⛵ Racing across the salt…',2);
      setTimeout(()=>{fadeTarget=0;transit=false;const p=Math.random()<.35?1:Math.random()<.6?2:3;const prize=[0,rw(45),rw(20),rw(8)][p];
        say([{who:'Club captain',text:['','First across the line! Nobody reads the wind like you.','Second! Half a sail behind.','Third. The crust was bumpy today.'][p]}]);pay(prize,'land-yacht race');},1600);}
    reg({id:'bsalt',zone:'bsalt',region:'outback',parent:'brk',name:{en:'Brick Town · Salt Lake',th:'ทะเลสาบเกลือ'},engines:['islandmap','terrain','foliage','trees','life','building','props'],gates:[]});
    EDGES.link('brk','e','bsalt','w',{pb:[3106,28],la:'Salt Lake',lb:'Brick Town'});
    EDGES.bsalt=C;}

  /* ======================= Brick Town · Old Diggings ======================= */
  {const SHAFTS=[[-18,-10],[6,-20],[22,4],[-8,14]],SPOTS=[[-24,-4],[-12,-24],[14,-12],[30,-14],[10,18],[-30,20]],HUT={x:0,z:2};
    const C=EDGEMAP.make({id:'bdig',cx:3310,half:50,title:'Brick Town · Old Diggings',eb:'Abandoned gold diggings south of town',bg:'#b8643c',
      palette:{g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',sandW:'#b8643c',sand:'#c86a3e',sandB:'#b85a32',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'},
      terrain:{sandAt:(x,z)=>{const n=Math.sin(x*.09+z*.13)*.5+Math.sin(x*.21-z*.17)*.3;return Math.max(0,Math.min(1,.85+n*.5));}},
      arrive:[0,-40],
      hAt:(lx,lz)=>{let h=2+Math.max(0,(lz-24))*.12+Math.max(0,Math.abs(lx)-36)*.15+.3*Math.sin(lx*.17+lz*.09);
        SPOTS.concat(SHAFTS).forEach(([x,z],i)=>{const d=Math.hypot(lx-x-2.2,lz-z-1.4);if(d<3)h+=(3-d)*.28*(i%2?.8:1);});return h;},
      paths:[{pts:[[0,-46],[0,-20],[HUT.x,HUT.z-3]],w:1.8,kind:'gravel'},{pts:[[0,-12],[-18,-8],[-26,-2]],w:1.1},{pts:[[0,-12],[14,-12],[22,2]],w:1.1}],
      trees:(()=>{const t=[];let sd=29;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let i=0;i<40;i++){const x=-46+r()*92,z=-46+r()*92;if(Math.abs(x)<4&&z<0||Math.hypot(x-HUT.x,z-HUT.z)<7)continue;t.push({k:i%2?'saltbush':(i%3?'gum':'wattle'),x,z,s:.55+r()*.4});}return t;})(),
      fol:{tuft:.3,flower:.05,bush:.25,tree:0},life:{kangaroo:2,flock:1},
      build:(R,C)=>{C.bld({x:HUT.x,z:HUT.z,rot:0,w:5,d:4,floors:1,style:'cottage',wall:'#b8b4aa',roof:'gable',roofColor:'#8f969b',verandah:true,sign:"MINER'S HUT"});
        /* timber windlass shafts */
        SHAFTS.forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,C.gH(x,z),z);R.add(g);const w='#7a5a3a';
          C.bx(g,2,.2,2,'#5e4430',0,.1,0);[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].forEach(([a,b])=>C.bx(g,.14,.3,.14,w,a,.3,b));
          [-.9,.9].forEach(a=>C.bx(g,.14,1.6,.14,w,a,.9,0));const d=C.cy(g,.22,1.7,'#8a6a44',0,1.5,0);d.rotation.z=Math.PI/2;C.bx(g,.06,.6,.06,'#4a3a2a',.95,1.3,.3);
          const hole=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({color:'#1a120c'}));hole.rotation.x=-Math.PI/2;hole.position.y=.21;g.add(hole);C.solid(x-1.1,z-1.1,x+1.1,z+1.1);});
        C.veh('ute',12,-2,{rot:.6,color:'#9a5a32'});C.solid(9.6,-4.4,14.4,.4);
        C.prop('sign',-4,-30,{text:['OLD DIGGINGS','KEEP OFF SHAFTS'],rot:-.2});C.prop('fence',0,0,{lines:[[-20,-12.4],[-16,-12.4]]});
        SPOTS.forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,C.gH(x,z)+.02,z);R.add(g);const m=new THREE.Mesh(new THREE.RingGeometry(.5,.75,20),new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.5,depthWrite:false}));m.rotation.x=-Math.PI/2;g.add(m);C['sp'+x+z]=g;});},
      tick:(dt,t,C)=>{const f=S.dig||{};SPOTS.forEach(([x,z])=>{const g=C['sp'+x+z];if(!g)return;g.visible=f['s'+x+z]!==RD();g.children[0].material.opacity=.3+Math.sin(t*3+x)*.2;});},
      targets:(TT,C)=>{const f=S.dig||{};SPOTS.forEach(([x,z])=>{if(f['s'+x+z]!==RD())TT.push({x:C.CX+x,z,r:1.3,label:'🪙 Fossick here',act:()=>fossick(x,z)});});
        TT.push({x:C.CX+HUT.x,z:HUT.z+3,r:1.8,label:"🏚 Old miner's hut",act:()=>say([{who:'Kip',text:'A tin mug, a calendar from long ago and a note: “Gone to town. Back when it rains.” It hasn’t rained much.'}])});}});
    function fossick(x,z){S.dig=S.dig||{};S.dig['s'+x+z]=RD();const pan=!!(S.brick&&S.brick.pan),r=Math.random();
      if(r<(pan?.36:.18)){S.dig.gold=(S.dig.gold||0)+1;pay(rw(40),'a gold nugget!');}
      else if(r<(pan?.6:.45)){S.dig.fossils=(S.dig.fossils||0)+1;toast('🦴 A little fossil shell ('+S.dig.fossils+'). Old Hoot will love this.',2.8);}
      else if(r<.75){pay(rw(8),'an old bottle');}else toast('Just red dirt this time.',1.8);try{save();}catch(e){}}
    reg({id:'bdig',zone:'bdig',region:'outback',parent:'brk',name:{en:'Brick Town · Old Diggings',th:'เหมืองทองเก่า'},engines:['islandmap','terrain','foliage','trees','life','building','props','vehicle'],gates:[]});
    EDGES.link('brk','s','bdig','n',{pb:[3310,-42.5],la:'Old Diggings',lb:'Brick Town'});
    EDGES.bdig=C;}
}catch(e){console.error('edgemaps',e);}})();
