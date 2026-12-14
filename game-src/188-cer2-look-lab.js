// ---------- Cervantes 2: the cray-fishing town rebuilt with the engines (Look Lab ?cer2; Paul, 14 Dec 2026: 'Cervantes ทำแผนที่ใหม่โดยใช้ engine') ----------
// One EDGEMAP module (part 188-edges): zone cer2, x 6490-6590 (centre 6540; next free strip after the airport's airarr), sea to the north (-z).
// Engines: IslandMap doc (Terrain + Foliage/Tree + Life), Water Sea, Road Engine (Cadiz Street + Aragon Street with traffic), Building Kit,
// Props, Vehicle Engine (cars, caravans, cray boats), Wharf Engine (the town jetty), Anime Character Engine (Nok and the locals).
// Everything Kip could do in the old Cervantes (part 160, zone cer) is here: Nok's Thai Kitchen (talk, order, the crayfish curry dinner
// once the Pinnacles and Lancelin are seen), the general store, the cray co-op and its shop, the Cray Shack, jetty and beach fishing,
// free BBQs, the holiday park (flat white, a cabin for the night), the Pinnacles sign, pelicans. S.road flags are the old ones.
// Live (Paul, 14 Dec 2026: 'Cervantes ให้นกส่งจดหมายเชิญ' + 'ลบ cervantes เก่า'; the old part 160 is deleted): once Island life is done, Nok's letter
// arrives in the mailbox with 100 coins for the fare, and Postie Ken (every town) can take Kip to Cervantes; a Postie stands in Cervantes too, and the
// red hire car drives Kip back to Fremantle Station. ?nocer2 = off, ?cer2 drops Kip in (Look Lab).
var CER2_LIVE=!/[?&#]nocer2\b/.test(location.search+location.hash);
if(typeof EDGES!=='undefined'&&EDGES.on&&typeof EDGEMAP!=='undefined'&&EDGEMAP.make)(()=>{try{
  const LAB=/[?&#]cer2\b/.test(location.search+location.hash);
  if(!CER2_LIVE&&!LAB)return;
  const CER={on:true};window.__CER2=CER;
  const shore=x=>-16+1.6*Math.sin(x*.06)+1.2*Math.sin(x*.023+1);
  const ROADZ=11,SIDEX=26;
  const NOK=[-17.5,6.6],NOKP=[-11.4,8.5],NOKDOOR=[-18,5.2],STORE=[-31,5.6],COOP=[20,5.8],COOPSHOP=[27.6,6],SHACK=[38,-6.4],RECEP=[-30,18.6],CAB=[[-41,27],[-34,27],[-41,36],[-34,36]];
  const BBQ=[[-34,-6],[-6,-6]],SIGNP=[31,44],ARR=[38,20],JET={x:4};
  const PAL={g0:'#7f8a4c',g1:'#8a945a',g2:'#96a064',g3:'#a2a86c',g4:'#b0b07a',dry:'#cdbf8e',sandW:'#f6f0e2',sand:'#f2e8d2',sandB:'#e4d8bc',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c4b89c',rock:'#b4aa94'};
  const inBox=(x,z,x1,z1,x2,z2)=>x>x1&&x<x2&&z>z1&&z<z2;
  const T0=(f,d)=>{try{return f();}catch(e){return d;}};
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const C=EDGEMAP.make({id:'cer2',cx:6540,half:50,title:'Cervantes',eb:'A cray-fishing town on the turquoise coast',bg:'#f2e8d0',palette:PAL,sea:true,WL:-1.4,run:.22,arrive:ARR,
    note:'Nok’s Thai Kitchen is on Cadiz Street · the jetty is across the park.',
    terrain:{sandAt:(x,z)=>{const d=z-shore(x);return d<7?1:Math.max(0,1-(d-7)/2.5);}},
    hAt:(lx,lz)=>{const d=lz-shore(lx);if(d<0)return Math.max(-2.6,d*.16);if(d<7)return Math.min(2.04,.06+d*.28);
      let h=2.05+.05*Math.sin(lx*.21+lz*.13);if(lz>30)h+=Math.min(.5,(lz-30)*.03);return h;},
    paths:[{pts:[[-48,-4],[48,-4]],w:1.8,kind:'gravel'},{pts:[[JET.x,-4],[JET.x,8]],w:1.8},{pts:[[-30,-4],[-30,8]],w:1.4},{pts:[[36,-4],[36,8]],w:1.4},
      {pts:[[-30,14],[-30,44]],w:2,kind:'gravel'},{pts:[[-46,31.5],[-16,31.5]],w:1.8,kind:'gravel'}],
    keepOut:(x,z)=>Math.abs(z-ROADZ)<4||(z>ROADZ&&Math.abs(x-SIDEX)<4)||inBox(x,z,-36,0,-12,10)||inBox(x,z,10,0,32,10)||inBox(x,z,30,14,48,27)||inBox(x,z,-46,14,-14,44)||inBox(x,z,-10,17,22,46)||Math.abs(x-JET.x)<3||inBox(x,z,32,-10,44,-2),
    trees:[...[-44,-35,-26,-12,13,22,30,44].map((x,i)=>({k:'norfolk',x,z:-2.2,s:.85+(i%3)*.1})),
      ...[[-48,20],[-48,42],[-12,48],[24,48],[46,34],[-12,16],[8,16]].map(([x,z],i)=>({k:i%2?'pep':'teatree',x,z,s:.85})),
      ...[[34,36],[40,40],[46,46],[30,48],[-46,10]].map(([x,z])=>({k:'saltbush',x,z,s:.9}))],
    fol:{tuft:.4,flower:.12,bush:.18,tree:0},life:{gull:7,pelican:3,swimmer:3,sunbather:4,picnic:2,walker:6,jogger:1,kangaroo:2,dolphin:1,dogfetch:1},
    build:(R,C)=>{
      const on=(g,x,z)=>{g.position.set(x,C.gH(x,z),z);R.add(g);return g;};
      /* ---- roads: Cadiz Street along the foreshore, Aragon Street south to the Pinnacles road; cars drive them ---- */
      try{const RG=new THREE.Group();R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:(x,z)=>C.gH(x,z),smooth:true,gammaOut:true,roundabouts:false});
        N.road([[-52,ROADZ],[52,ROADZ]],{type:'street',footpath:true});N.road([[SIDEX,ROADZ],[SIDEX,52]],{type:'street',footpath:true});N.build();C.N=N;RG.traverse(o=>{o.__pxSkip=1;});
        ['ute','sedan','hatch','ute','suv'].forEach((k,i)=>{const v=C.veh(k,0,0,{});try{if(v)C.V.drive(v,N,{road:i===3?1:0,t:(i*.23)%1,dir:i%2?1:-1,speed:2.8});}catch(e){try{v.g.parent.remove(v.g);}catch(er){}}});}catch(e){console.warn('cer2 roads',e);}
      /* ---- shops along the north side of Cadiz Street, fronts to the street ---- */
      C.bld({x:STORE[0],z:1.4,rot:0,w:8,d:6,floors:1,style:'shop',sign:'SANDPIPER GENERAL STORE',awning:'#3f86d6',wall:'#f2ece0',roof:'skillion',roofColor:'#9aa4a8'});
      C.bld({x:NOK[0],z:1.2,rot:0,w:10,d:6,floors:1,style:'cafe',sign:'NOK’S THAI KITCHEN',awning:'#c9473f',wall:'#f4e2c8',trim:'#c9a44a',roof:'hip',roofColor:'#b8562e',verandah:true});
      C.bld({x:COOP[0],z:1.4,rot:0,w:12,d:8,floors:1,style:'bigbox',sign:'SALTBUSH CRAY CO-OP',wall:'#d8dcd8',roofColor:'#8a949a'});
      C.bld({x:SHACK[0],z:SHACK[1]-1.6,rot:0,w:6,d:4,floors:1,style:'kiosk',sign:'THE CRAY SHACK',awning:'#2f8ab0'});
      /* Nok's terrace: tables under red umbrellas, lanterns on a string */
      [[-21.5,7.4],[-17.5,7.6],[-13.5,7.4]].forEach(([x,z],i)=>{C.prop('cafeset',x,z,{rot:0});C.solid(x-.9,z-.9,x+.9,z+.9);});
      CER.lanterns=[];{const g=on(new THREE.Group(),NOK[0],8.9);for(let i=-5;i<=5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:'#e8503a'}));l.position.set(i*.9,2.4-.15*Math.cos(i*.5),0);g.add(l);CER.lanterns.push(l);}
        [-4.8,4.8].forEach(x=>C.cy(g,.05,2.6,'#5a3a26',x,1.3,0));}
      /* the co-op yard: pot stacks, ice bins, a little truck */
      [[13.2,7],[14.4,7],[26.6,7.6]].forEach(([x,z])=>{C.prop('crate',x,z);});
      {const g=on(new THREE.Group(),12.8,8.2);for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){const p=C.cy(g,.32,.5,'#3a3a3e',j*.7+i*.35,.25+i*.5,0,.38);p.rotation.z=.08;}C.solid(12.3,7.7,14.9,8.7);}
      C.veh('truck',29.4,2.2,{rot:0,color:'#f2f0ea',livery:'CRAY CO-OP'});C.solid(28.3,-.6,30.5,5);
      /* the Cray Shack deck */
      {const D=new THREE.Mesh(new THREE.BoxGeometry(7,.18,4),C.planks(7,4,'#b08a62','#7a5a3e'));D.position.set(SHACK[0],.12,SHACK[1]+1.4);D.receiveShadow=true;R.add(D);C.deck(SHACK[0]-3.5,SHACK[1]-.6,SHACK[0]+3.5,SHACK[1]+3.4,.21);
        [[-2,1.6],[1.4,1.4]].forEach(([dx,dz])=>C.prop('picnic',SHACK[0]+dx,SHACK[1]+dz,{color:'#2f8ab0'}));}
      /* ---- foreshore park: free electric BBQs under shelters, picnic tables, bins, lamps ---- */
      BBQ.forEach(([x,z])=>{const g=on(new THREE.Group(),x,z);[[-1.9,-1.3],[1.9,-1.3],[-1.9,1.3],[1.9,1.3]].forEach(([a,b])=>C.bx(g,.14,2.4,.14,'#6e4e2e',a,1.2,b));
        const rf=C.bx(g,4.6,.16,3.4,'#2f6a8a',0,2.5,0);rf.rotation.z=.04;C.bx(g,1.6,.9,.7,'#c8ccd0',0,.45,-.6);C.bx(g,1.4,.04,.55,'#3a3a3e',0,.92,-.6);C.prop('picnic',x,z+.8);C.solid(x-1.2,z-1.1,x+1.2,z+1.4);});
      [[-44,-4],[-20,-4],[12,-4],[28,-4],[44,-4]].forEach(([x,z])=>C.prop('bench',x,z-1.2,{rot:0}));
      [[-40,-3],[-24,-3],[-8,-3],[8,-3],[24,-3],[40,-3]].forEach(([x,z])=>C.prop('lamp',x,z));[[-28,-3],[0,-3],[32,-3]].forEach(([x,z])=>C.prop('bin',x,z));
      [[-38,-12],[-14,-12.4],[22,-12],[44,-11]].forEach(([x,z],i)=>{C.prop('umbrella',x,z,{color:['#e8457a','#2f6fb0','#f2c84a','#5bb48a'][i]});C.prop('towel',x+.9,z+.2);});
      /* ---- the town jetty (Wharf Engine) ---- */
      try{const z0=shore(JET.x);const W=C.W=WHARF_ENGINE.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),seaLevel:C.WL,seed:21});
        W.build({x:JET.x,z:z0+.4,ang:-Math.PI/2,len:24,width:2.4,deck:.9,beach:4,stop:(x,z)=>C.gH(x,z)>-.05,head:{len:5,width:9},pontoon:false,boats:2,gulls:3,
          style:{deck:'#b89a72',roof:'#2f6a8a',kiosk:'#c8443a',flag:'#2f6fb0',rail:'#a08a6a'},items:{shelter:1,kiosk:0,lamps:1,flag:1,fishTable:1,crabPots:1,crates:1,lifeRing:1,lights:0}});
        R.add(W.root);W.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}catch(e){console.warn('cer2 wharf',e);}
      /* cray boats on their moorings, a tinny pulled up by the boat ramp */
      [['fishingboat',-14,-30,.3],['fishingboat',16,-32,-.4],['fishingboat',26,-26,.8],['speedboat',40,-20,1.4]].forEach(([k,x,z,r])=>{try{C.veh(k,x,z,{rot:r,color:k==='fishingboat'?'#f4f2ea':null});}catch(e){}});
      {const g=on(new THREE.Group(),44,shore(44)+.6);C.bx(g,3,.06,3,'#9a9ea2',0,.03,1.2);}
      /* ---- Crayside Holiday Park: reception, cabins, caravans, a camp kitchen ---- */
      C.bld({x:RECEP[0],z:RECEP[1]-1.5,rot:Math.PI,w:6,d:4,floors:1,style:'kiosk',sign:'CRAYSIDE HOLIDAY PARK',awning:'#5bb48a'});
      CAB.forEach(([x,z],i)=>C.bld({x,z,rot:0,w:4.4,d:3.6,floors:1,style:'cabin',wall:['#f2e6c8','#cfe2e6','#f4d8c8','#e2ecd0'][i],roofColor:'#7a8a94',verandah:true}));
      [['caravan',-22,24,0],['campervan',-17,24,0],['caravan',-22,38,Math.PI],['campervan',-17,38,0]].forEach(([k,x,z,r])=>{try{C.veh(k,x,z,{rot:r});}catch(e){}C.solid(x-1.2,z-2.2,x+1.2,z+2.2);});
      {const g=on(new THREE.Group(),-24,31.5);[[-1.6,-1],[1.6,-1],[-1.6,1],[1.6,1]].forEach(([a,b])=>C.bx(g,.12,2.2,.12,'#6e4e2e',a,1.1,b));C.bx(g,3.8,.14,2.8,'#c8d0d4',0,2.26,0);C.bx(g,2.6,.9,.6,'#e8e4dc',0,.45,-.7);C.solid(-25.5,30,-22.5,32);CER.kitchen=[-24,31.5];}
      C.prop('sign',-14.6,15.6,{text:['CRAYSIDE','holiday park'],rot:0});
      /* ---- houses: weatherboard and fibro, tin roofs ---- */
      [[-6,22,'bungalow','#f2ece0'],[4,22,'house','#cfe2e6'],[14,22,'bungalow','#f4e2c8'],[-6,36,'house','#e2ecd0'],[4,36,'bungalow','#f2d8d0'],[14,36,'house','#f2ece0']].forEach(([x,z,st,w],i)=>{
        C.bld({x,z,rot:0,w:6,d:5,floors:1,style:st,wall:w,roofColor:i%2?'#8a949a':'#b8562e',verandah:true});C.prop('fence',0,0,{lines:[[x-3.2,z+3.6],[x+3.2,z+3.6]]});});
      /* ---- the car park with Kip's hire car ---- */
      {const pm=new THREE.MeshLambertMaterial({color:'#5a5e66'});const p=C.plane(R,15,10,pm,39,C.gH(39,21)+.03,21);p.__pxSkip=1;
        for(let i=0;i<6;i++){const l=C.plane(R,.08,4,new THREE.MeshLambertMaterial({color:'#f2f2ea'}),33+i*2.4,C.gH(39,21)+.05,19.4);}}
      [['hatch',33.6,19.5,'#e2584f'],['ute',36,19.5,'#f4f2ea'],['ute',40.8,19.5,'#3a5a8a'],['campervan',45,19.8,null]].forEach(([k,x,z,c])=>{try{C.veh(k,x,z,{rot:Math.PI,color:c});}catch(e){}C.solid(x-.9,z-1.9,x+.9,z+1.9);});
      /* ---- signs ---- */
      C.prop('sign',-46,15.5,{text:['CERVANTES','welcome'],rot:.15});
      C.prop('arrowpost',SIGNP[0],SIGNP[1],{arrows:['PINNACLES 19','LAKE THETIS 2','JETTY']});
      C.prop('sign',JET.x+2.4,-2.6,{text:['TOWN JETTY','fishing'],rot:0});
      /* ---- people (Anime Character Engine) ---- */
      CER.nok=C.npc(R,'mum',{name:'Nok',fur:'#9a7c62',fur2:'#d4b898',cloth:{shirt:'#c9473f',pat:'plain',trim:'#f4d04a',apron:'#f4ecd8',pants:'#2a2230',boots:'#2a2230',scarf:'#f4d04a'},acc:{scarf:'#f4d04a'}},NOKP[0],NOKP[1],-.3);
      C.npc(R,'remy',{name:'Shack cook',cloth:{shirt:'#2f8ab0',apron:'#f4f0e6'},hat:{k:'cap',c:'#2f8ab0',b:'#1e5a7a'}},SHACK[0]+1.6,SHACK[1]+.9,-.2);
      C.npc(R,'mina',{name:'Co-op hand',cloth:{shirt:'#f08a3c',pants:'#2f3b5c'},acc:{hivis:true}},COOPSHOP[0]-1,COOPSHOP[1]+1.1,.3);
      C.npc(R,'bob',{name:'Park host',cloth:{shirt:'#5bb48a',pat:'plain'}},RECEP[0]+1.6,RECEP[1]+.6,0);
      /* the town folk stand as tall as Kip (he is twice the old size) */C.npcs.forEach(a=>{try{a.root.scale.multiplyScalar(1.8);}catch(e){}});
    },
    tick:(dt,t,C,nt)=>{try{C.W&&C.W.tick(dt,{dark:nt||0,wind:(typeof wxC!=='undefined'&&wxC.wind)||.4});}catch(e){}
      if(CER.lanterns){const h=((S.time||0)%1440)/60,k=Math.max(nt||0,Math.max(0,Math.min(1,(h-17.6)/1.2)));CER.lanterns.forEach((l,i)=>{l.material.color.setRGB(.55+.45*k,.25+.2*k*(.8+.2*Math.sin(t*3+i)),.15);});}},
    targets:(TT,C)=>targets(TT,C)});
  CER.C=C;
  /* the wharf is walkable: the deck height comes from the Wharf Engine, its posts and shelter block Kip */
  {const K=C.K,w0=K.walk,h0=K.h;K.walk=(x,z)=>{const lx=x-C.CX,lz=z-C.CZ;if(C.W&&C.W.h(lx,lz)!=null)return !C.W.solids.some(s=>Math.hypot(lx-s[0],lz-s[1])<s[2]+.2);return w0(x,z);};
    K.h=(x,z)=>{const lx=x-C.CX,lz=z-C.CZ;if(C.W){const y=C.W.h(lx,lz);if(y!=null)return y;}return h0(x,z);};}
  /* ---- things to do (the old Cervantes' list, same coins and stamina) ---- */
  const W1=t=>({who:'Nok',text:t});
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const fadeDo=fn=>{if(transit)return;transit=true;fadeTarget=.95;setTimeout(()=>{try{fn();}catch(e){console.error(e);}updateCamera(0,true);fadeTarget=0;transit=false;save();},850);};
  const X=x=>C.CX+x;
  function nokTalk(){S.road=S.road||{};
    if(!S.road.nok){S.road.nok=1;save();say([W1('Kip?! KIP!! สวัสดี Kip! You got my letter! You actually came all the way up!'),W1('Look at you, a real café owner now. Come here, hug first, then food. กินข้าวยัง? Have you eaten?'),
      W1('This is my little kitchen. The crays come straight off the boats at the co-op, so my green curry is the freshest on the whole coast.'),W1('Stay as long as you like. The holiday park over the road has cute cabins, and there’s a free BBQ by the beach if you get hungry at midnight. หิวก็มาหานะ!')]);return;}
    const hr=(S.time%1440)/60;
    if(!S.road.dinner&&hr>=17){dinner();return;}
    if(!S.road.dinner){say([W1('Come back for dinner tonight, after five. I’m saving the biggest cray for you!'),W1('Have a look around first: the jetty, the co-op, the beach. Cervantes is small but it’s lovely.')]);return;}
    say([W1(pick(['The curry pot is always on for you, Kip. มาบ่อยๆ นะ!','Tell your Mum and Dad there’s a table here for them too.','Busy night! The cray boats came in heavy today.','You should put a Thai iced tea on your café menu. Just saying!']))]);}
  function dinner(){fadeDo(()=>{if((S.time%1440)<1150)S.time=Math.floor(S.time/1440)*1440+1150;player.x=X(-17.5)-.8;player.z=8.6;player.bike=false;player.carry=null;S.road.dinner=1;
    setTimeout(()=>say([{who:'',text:'The sun slips into the sea. Red lanterns glow along the terrace, and Nok carries out a steaming pot.'},W1('Ta-daa! Crayfish green curry. Fresh cray from the co-op, Thai basil from my pots, a little extra chilli for you. กินเยอะๆ นะ!'),
      {who:'Kip',text:'Nok… this is the best thing I’ve ever eaten. Can I put it on my café menu?'},W1('Only if you call it “Nok’s curry”! Cheers, Kip. To little businesses by the sea.')],()=>{eat(40,'crayfish green curry with jasmine rice');}),900);});}
  const DISH=[['pad Thai with prawns',8,24],['a green curry with jasmine rice',9,26],['tom yum soup',7,20],['massaman beef curry',10,28],['som tum and sticky rice',6,18],['mango sticky rice',5,14]];
  function targets(T,C){
    const nokLbl=!(S.road&&S.road.nok)?'🙏 Talk to Nok':(!(S.road&&S.road.dinner)&&(S.time%1440)>=1020)?'🍲 Dinner at Nok’s · crayfish green curry':'🙏 Talk to Nok';
    T.push({x:X(NOKP[0]),z:NOKP[1]+1,r:1.6,label:nokLbl,act:nokTalk});
    T.push({x:X(NOKDOOR[0]+3),z:NOKDOOR[1]+1.6,r:1.3,label:'🍜 Nok’s Thai Kitchen · order Thai food',act:()=>{const d=pick(DISH);if(!pay(d[1]))return;popText('อร่อย!',{x:player.x,y:2.4,z:player.z});eat(d[2],d[0]);S.cerFood=(S.cerFood||0)+1;}});
    T.push({x:X(STORE[0]),z:STORE[1],r:1.4,label:'🍦 Sandpiper General Store · ice-cream and snacks (4 coins)',act:()=>{if(!pay(4))return;eat(12,pick(['a choc-top ice-cream','a meat pie with sauce','a bag of hot chips','a lamington and a cold milk']));}});
    T.push({x:X(COOP[0]),z:COOP[1]+.6,r:1.6,label:'🦞 Saltbush Cray Co-op · watch the crays being sorted',act:()=>say(['The co-op is loud and cold and smells of the sea. Workers in orange sort crays into blue tubs by size.','Worker: Western rock lobster, mate. The boats pull the pots at dawn and we ship them out live the same day.'])});
    T.push({x:X(COOPSHOP[0]),z:COOPSHOP[1]+.6,r:1.3,label:'🥖 Cray Co-op shop · cray roll (10 coins)',act:()=>{if(!pay(10))return;eat(26,'a fresh cray roll with lemon mayo');}});
    T.push({x:X(SHACK[0]),z:SHACK[1]+.4,r:1.5,label:'🍤 The Cray Shack · seafood lunch (12 coins)',act:()=>{if(!pay(12))return;popText('Yum!',{x:player.x,y:2.4,z:player.z});eat(32,pick(['a seafood basket: half a grilled cray, prawns, calamari and chips','a cray roll and a bucket of prawns','fish and chips with a squeeze of lemon']));}});
    {let e=null;try{e=C.W&&C.W.spots&&C.W.spots.end;}catch(er){}if(e)T.push({x:X(e[0]),z:e[1],r:1.8,label:'🎣 Fish off the Cervantes jetty',act:()=>startFishing({name:'the end of the Cervantes jetty'})});}
    T.push({x:X(-44),z:shore(-44)+1.4,r:1.6,label:'🎣 Beach fishing in the surf',act:()=>startFishing({name:'the beach at Cervantes'})});
    BBQ.forEach(([x,z],i)=>T.push({x:X(x),z:z+1.6,r:1.4,label:'🔥 Free electric BBQ · cook a sausage sizzle',act:()=>say([i?'Sizzle! Two snags in bread and some fried onion. A gull watches every bite.':'Kip presses the big red button. The hotplate warms up with a tick-tick-tick. Sizzle! Snags, onions and a squiggle of sauce.'],()=>eat(18,'a sausage sizzle'))}));
    T.push({x:X(RECEP[0]),z:RECEP[1]+.4,r:1.4,label:'☕ Crayside reception · a flat white from the kiosk (3 coins)',act:()=>{if(!pay(3))return;eat(8,'a flat white from the park kiosk');}});
    {const cb=CAB[1];T.push({x:X(cb[0]),z:cb[1]+2.6,r:1.5,label:'🛏️ Rent a cabin for the night (30 coins)',act:()=>{if(!pay(30))return;fadeDo(()=>{if((S.time%1440)>=OPEN){S.time=1440+OPEN+20;newDay();}else S.time=OPEN+20;S.stamina=STAM_MAX;S.stamWarn=0;player.x=X(cb[0]);player.z=cb[1]+2.6;S.cerNights=(S.cerNights||0)+1;
      setTimeout(()=>say(['Kip sleeps like a log in the little cabin. Morning: magpies, the smell of someone’s bacon, and the sound of surf across the road.','Full stamina!']),900);});}});}
    T.push({x:X(CER.kitchen?CER.kitchen[0]:-24),z:(CER.kitchen?CER.kitchen[1]:31.5)+1.6,r:1.5,label:'🫖 Camp kitchen · make a cuppa',act:()=>say(['Kip boils the kettle in the camp kitchen. A couple of grey nomads share their chocolate biscuits.','Camper: Been all round Australia, love. Cervantes is still our favourite. The sunsets!'],()=>eat(6,'a cuppa and a biscuit'))});
    T.push({x:X(SIGNP[0]),z:SIGNP[1]-1.2,r:1.4,label:'🪧 Read the sign to the Pinnacles',act:()=>say(['THE PINNACLES 19 km · LAKE THETIS 2 km.','Kip: Thousands of stone spires in yellow sand. One day, Kip. One day.'])});
    T.push({x:X(33.6),z:21.8,r:1.5,label:'🚗 Drive the hire car back · Fremantle Station',act:()=>{if(transit)return;transit=true;fadeTarget=.95;setTimeout(()=>{transit=false;try{if(window.__RAIL2&&__RAIL2.enter){__RAIL2.enter('fre');}else{const p=IW(0,2.9);player.x=p.x;player.z=p.z;}}catch(e){}S.time+=90;updateCamera(0,true);fadeTarget=0;toast('🚗 Back at Fremantle Station · the ferry home is at the ticket office',2.6);save();},900);}});
    T.push({x:X(10),z:shore(10)+1.6,r:1.6,label:'🐦 Say hello to the pelicans',act:()=>say(['The pelicans eye Kip, then the co-op. They know where the scraps come from.'])});
    {const lx=player.x-C.CX,lz=player.z;if(lz<shore(lx)-.8&&!(C.W&&C.W.h(lx,lz)!=null))T.push({x:player.x,z:player.z,r:1.2,label:'🏊 Float in the turquoise water',act:()=>say(['Kip floats on his back. The water is clear as glass, and a cray boat putters home past the reef.'])});}
  }
  /* ---- Nok's letter: after Island life, once; 100 coins in the envelope for Postie Ken's fare ---- */
  const invited=()=>!!(S.road&&S.road.invite);
  CER.letter=function(){S.road=S.road||{};if(S.road.invite)return;S.road.invite=1;S.mail=S.mail||[];
    S.mail.unshift({day:S.day,from:'Nok · Cervantes',text:'Kip!! It’s Nok from uni. Guess what: I finally opened my own little Thai kitchen in Cervantes, a cray-fishing town up the coast. Please come and eat with me! Show this letter to Postie Ken, he can bring you here from any town. I’ve put 100 coins in the envelope for the fare. Bring an appetite! คิดถึงนะ — Nok 🙏',coins:100,read:false,got:false});
    try{toast('📬 A letter from Nok in Cervantes · open the mailbox',3.2);}catch(e){}try{save();}catch(e){}};
  if(CER2_LIVE)setInterval(()=>{try{if(!S||T0(()=>VISIT,null))return;if(!invited()&&S.story&&(S.story.howto||0)>=1)CER.letter();}catch(e){}},2500);
  try{const _lk=WREG.lock;WREG.lock=function(id){if(id==='cer2'&&!invited()&&!LAB&&!T0(()=>isGM(),false))return 'Nok’s letter will invite Kip to Cervantes';return _lk.apply(this,arguments);};}catch(e){}
  (function pst(){try{if(window.__POSTIE&&__POSTIE.TOWNS){if(!__POSTIE.TOWNS.includes('cer2'))__POSTIE.TOWNS.push('cer2');return;}}catch(e){}setTimeout(pst,1000);})();
  try{window.__WORLD&&__WORLD.add({id:'cer2',zone:'cer2',kind:'town',tier:'free',status:'live',lab:'?cer2',name:{en:'Cervantes',th:'เซอร์แวนทีส'},
    engines:['islandmap','terrain','foliage','trees','life','sea','road','building','props','vehicle','wharf','anime'],gates:[],soon:'Cervantes opens soon'});}catch(e){}
  /* Look Lab: ?cer2 drops Kip on Cadiz Street by the car park once the island is built */
  if(LAB)(function drop(){try{if(running&&!overlay&&!dlgOpen()&&!transit&&!CER.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){CER.went=1;EDGES.hop(C.CX+ARR[0],ARR[1],'Cervantes','cer2');return;}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('cer2',e);}})();
