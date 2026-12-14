// ---------- Road trip north: Fremantle Station -> Coast Road -> Lancelin -> Pinnacles (Look Lab ?roadtrip; Paul, 14 Dec 2026:
// 'ควรทำ เครือข่าย modular map เป็นถนนไป region ต่างๆ ... ขับรถที่ซื้อมา' + 'ทำเส้นนี้ Fremantle → Coast Road → Lancelin → Pinnacles') ----------
// Road modules: each stretch of road is one small EDGEMAP map, joined to the next by edge gates on the road itself. Kip drives his own
// car (Vehicle Engine 'pipmini' with a surfboard on the roof) through all of them; the car comes with him through every road gate.
//   rcoast  Coast Road (x 6610-6710, centre 6660): two-lane coast highway north, sea and white beach on the west, dunes, coastal heath,
//           Coastline Roadhouse (fuel canopy, pies and coffee), a dune lookout with a telescope, beach access for a swim, kangaroo signs.
//   lan2    Lancelin (6730-6830, 6780): small bay town, jetty (Wharf Engine), bakehouse, general store, board hire, tavern, holiday cabins,
//           and the big white sand dunes to the east: hire a sandboard, ride the dune (tap game), 3 runs a real day.
//   pin2    The Pinnacles (6850-6950, 6900): yellow sand desert with hundreds of limestone spires, Desert Discovery Centre, a gravel loop
//           drive, a lookout hill; five named spires to photograph, stargazing at night. North gate -> Cervantes (cer2, Aragon Street).
// Way in: an edge gate on Fremantle Station's forecourt (right end, '→ COAST ROAD NORTH'). Kip gets into his car there and drives.
// Driving: the normal walk stick moves the car, twice Kip's bike speed on a road, slower on sand (4WD keeps more speed);
// '🅿️ Park the car' gets out, '🚗 Drive Kip's car' gets back in. Leaving the road maps parks the car at the station.
// ROADTRIP_LIVE=false; ?roadtrip drops Kip in the car at the start of the Coast Road; window.__ROADTRIP. Next free strip x 6960.
var ROADTRIP_LIVE=false;
if(typeof EDGES!=='undefined'&&EDGES.on&&typeof EDGEMAP!=='undefined'&&EDGEMAP.make)(()=>{try{
  const Q=location.search+location.hash,LAB=/[?&#](roadtrip|edge=(rcoast|lan2|pin2))\b/.test(Q);
  if(!ROADTRIP_LIVE&&!LAB)return;
  const RT={on:true,ids:['rcoast','lan2','pin2'],maps:{}};window.__ROADTRIP=RT;
  const T0=(f,d)=>{try{return f();}catch(e){return d;}};
  const RD=()=>T0(()=>RDAY(),Math.floor(Date.now()/864e5));
  const NT=()=>typeof NIGHT!=='undefined'?NIGHT:0;
  const ST=()=>{S.rt=S.rt||{};return S.rt;};
  const give=(n,msg)=>{S.coins+=n;toast('+'+n+' coins · '+msg,2.6);try{popText('+'+n,{x:player.x,y:2.4,z:player.z});}catch(e){}save();};
  const daily=(key,n,busy,fn)=>()=>{const s=ST(),d=RD(),k=s[key]||(s[key]={d:-1,c:0});if(k.d!==d){k.d=d;k.c=0;}if(k.c>=n){say([{who:'Kip',text:busy}]);return;}k.c++;fn();save();};
  const fadeDo=fn=>{if(transit)return;transit=true;fadeTarget=.95;setTimeout(()=>{try{fn();}catch(e){console.error(e);}updateCamera(0,true);fadeTarget=0;transit=false;save();},850);};
  const menu=(title,sub,items)=>openTravel(title,sub,items.map((it,i)=>({id:'rtm'+i,name:it[0],note:'+'+it[2]+' stamina',lock:null,fare:it[1],btn:'Buy',
    ride:()=>{try{eat(it[2],it[0].replace(/^\S+ /,''));}catch(e){S.stamina=Math.min(100,(S.stamina||0)+it[2]);}try{save();}catch(e){}}})),'Coins for stamina');
  /* distance from a point to a polyline */
  const segD=(px,pz,pts)=>{let b=1e9;for(let i=0;i<pts.length-1;i++){const ax=pts[i][0],az=pts[i][1],vx=pts[i+1][0]-ax,vz=pts[i+1][1]-az,L=vx*vx+vz*vz;let t=L?((px-ax)*vx+(pz-az)*vz)/L:0;t=t<0?0:t>1?1:t;const dx=px-ax-vx*t,dz=pz-az-vz*t;b=Math.min(b,dx*dx+dz*dz);}return Math.sqrt(b);};
  const line=(f,z0,z1,st)=>{const p=[];for(let z=z0;z0>z1?z>=z1:z<=z1;z+=z0>z1?-st:st)p.push([+f(z).toFixed(2),z]);return p;};
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const rnd=seed=>{let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647;};
  const gq=()=>String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();
  /* a yellow kangaroo warning diamond on a post */
  const rooSign=(R,C,x,z,ry)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.rotate(Math.PI/4);g.fillStyle='#1d1d1d';g.fillRect(-86,-86,172,172);g.fillStyle='#f2c230';g.fillRect(-78,-78,156,156);g.setTransform(1,0,0,1,0,0);
    g.fillStyle='#1d1d1d';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('ROOS',128,118);g.font='bold 24px sans-serif';g.fillText('NEXT 30 km',128,152);
    const G=new THREE.Group();G.position.set(x,C.gH(x,z),z);G.rotation.y=ry||0;const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:THREE.DoubleSide}));p.position.y=2.1;G.add(p);
    C.bx(G,.08,2.1,.08,'#8a8d92',0,1.05,-.03);R.add(G);return G;};
  const reg=m=>{if(EDGES.off[m.id])return;try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'free',status:ROADTRIP_LIVE?'live':'lab',region:'north',lab:'?roadtrip',soon:m.name.en+' opens soon',unlock:'always',gates:[]},m));}catch(e){}};
  const roadNet=(R,C,roads,cars)=>{try{const RG=new THREE.Group();R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:(x,z)=>C.gH(x,z),smooth:true,gammaOut:true,roundabouts:false});
      roads.forEach(r=>N.road(r.pts,{type:r.type,footpath:false}));N.build();C.N=N;RG.traverse(o=>{o.__pxSkip=1;});
      (cars||[]).forEach(([k,ri,t,dir,col],i)=>{const v=C.veh(k,0,0,{color:col||null});try{if(v)C.V.drive(v,N,{road:ri,t,dir,speed:k==='campervan'?2.6:3.4});}catch(e){try{v.g.parent.remove(v.g);}catch(er){}}});}catch(e){console.warn(C.k+' roads',e);}};
  const sea=(lim)=>h=>h>=2?Math.min(lim,(h-2)*.7):h>0?-1.26+h/2*1.26:-1.4+h*.8;

  /* ======================= Coast Road ======================= */
  {const RX=z=>8+3*Math.sin(z*.045),shore=z=>-20+2.5*Math.sin(z*.07+1);
    const ROAD=line(RX,54,-54,6),RH=[[RX(16),16],[RX(16)+9,16],[RX(16)+9,22]],LK=[RX(-8),-8],LKD=[-9,-8],BEACH=[shore(-30)+3,-30],RHX=RX(16)+13;
    const PAL={g0:'#7a8a4a',g1:'#86925a',g2:'#929a62',g3:'#9aa26a',g4:'#a6aa72',dry:'#c8b888',sandW:'#efe6d2',sand:'#f4ecda',sandB:'#e6dcc6',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c0b49a',rock:'#c8bfa8'};
    const C=EDGEMAP.make({id:'rcoast',cx:6660,half:50,title:'Coast Road',eb:'The coast highway north, sea on the left',bg:'#e8e0c8',palette:PAL,sea:true,WL:-1.4,run:.24,surf:true,arrive:[RX(42),42],
      note:'Drive north to Lancelin · the roadhouse has pies and coffee.',hm:sea(2.4),
      terrain:{sandAt:(x,z)=>{const d=x-shore(z);return d<6?1:d<9?1-(d-6)/3:0;}},
      hAt:(lx,lz)=>{const d=lx-shore(lz);if(d<0)return Math.max(-2.6,d*.16);if(d<6)return Math.min(2.04,.06+d*.33);
        const rd=Math.abs(lx-RX(lz));let h=2.05+.05*Math.sin(lx*.3+lz*.2);
        if(lx<RX(lz)-5)h+=sm((d-6)/4)*(1.1+.7*Math.sin(lz*.13+lx*.2))*sm((rd-5)/4);
        if(lx>RX(lz)+5)h+=sm((rd-5)/8)*(.6+.5*Math.sin(lz*.08)+.04*(lx-RX(lz)));
        if(Math.hypot(lx-LKD[0],lz-LKD[1])<5)h=Math.max(h,2.05+1.6*sm((5-Math.hypot(lx-LKD[0],lz-LKD[1]))/3));return h;},
      paths:[{pts:[[LK[0],LK[1]],[LKD[0]+1,LKD[1]]],w:1.4,kind:'gravel'},{pts:[[RX(-30),-30],[BEACH[0],-30]],w:1.6,kind:'gravel'}],
      keepOut:(x,z)=>segD(x,z,ROAD)<4.5||segD(x,z,RH)<5||(x>RX(16)+6&&x<RX(16)+20&&z>8&&z<26)||Math.hypot(x-LKD[0],z-LKD[1])<6||segD(x,z,[[LK[0],LK[1]],[LKD[0],LKD[1]]])<2.5,
      trees:[...[[34,-40],[30,-12],[36,30],[24,44],[40,4],[26,-30],[44,-24]].map(([x,z],i)=>({k:i%2?'teatree':'saltbush',x,z,s:.9})),...[[18,-44],[20,36],[38,-2]].map(([x,z])=>({k:'pep',x,z,s:.8}))],
      fol:{tuft:.5,flower:.25,bush:.35,tree:0},life:{gull:6,pelican:2,swimmer:2,sunbather:2,kangaroo:3,dolphin:1,butterfly:2},
      build:(R,C)=>{
        roadNet(R,C,[{pts:ROAD,type:'country'},{pts:RH,type:'street'}],[['ute',0,.15,1,'#f4f2ea'],['campervan',0,.55,-1],['sedan',0,.8,1,'#3a5a8a'],['suv',0,.35,-1,'#7a8a6a']]);
        /* Coastline Roadhouse: shop, fuel canopy with bowsers, a parked truck */
        C.bld({x:RHX,z:12.5,rot:0,w:9,d:6,floors:1,style:'shop',sign:'COASTLINE ROADHOUSE',awning:'#d8443a',wall:'#f2ece0',roof:'skillion',roofColor:'#9aa4a8'});
        {const g=new THREE.Group();g.position.set(RHX-1,C.gH(RHX-1,19.5),19.5);R.add(g);[[-3,-1.6],[3,-1.6],[-3,1.6],[3,1.6]].forEach(([a,b])=>C.bx(g,.22,3,.22,'#e8e8e4',a,1.5,b));C.bx(g,7.4,.36,4.4,'#d8443a',0,3.15,0);C.bx(g,7.6,.1,4.6,'#f4f2ee',0,2.92,0);
          [-1.6,1.6].forEach(x=>{C.bx(g,.6,1.2,.4,'#f2f0ea',x,.6,0);C.bx(g,.5,.3,.42,'#d8443a',x,1.1,0);});C.solid(RHX-1-2.1,19.2,RHX-1+2.1,19.8);}
        C.veh('truck',RHX+8,20,{rot:Math.PI/2,color:'#f4f2ec',livery:'COAST FREIGHT'});C.solid(RHX+5.8,19,RHX+10.2,21);
        C.prop('bench',RHX-4,16.4);C.prop('bin',RHX-5.4,16.2);C.prop('sign',RX(26)+3.2,26,{text:['ROADHOUSE','fuel · food · ice'],rot:0});
        /* the dune lookout: a timber deck on the dune with a telescope */
        {const y=C.gH(LKD[0],LKD[1]);const D=new THREE.Mesh(new THREE.BoxGeometry(4,.2,3),C.planks(4,3,'#b08a62','#7a5a3e'));D.position.set(LKD[0],y+.25,LKD[1]);D.castShadow=D.receiveShadow=true;R.add(D);C.deck(LKD[0]-2,LKD[1]-1.5,LKD[0]+2,LKD[1]+1.5,y+.36);
          const g=new THREE.Group();g.position.set(LKD[0]-1.4,y+.35,LKD[1]-.6);R.add(g);C.cy(g,.06,1.1,'#5a5e66',0,.55,0);const tb=C.cy(g,.09,.7,'#2f6a8a',0,1.15,0,.12);tb.rotation.z=Math.PI/2-.2;
          [[-2,-1.5],[2,-1.5],[-2,1.5],[2,1.5]].forEach(([a,b])=>C.cy(R,.05,.9,'#7a5a3e',LKD[0]+a,y+.75,LKD[1]+b));C.prop('sign',LK[0]-2.4,LK[1]+1.6,{text:['COAST LOOKOUT'],rot:0});}
        C.prop('sign',RX(46)+3,46,{text:['LANCELIN 30 km','PINNACLES 90 km'],rot:0});rooSign(R,C,RX(34)+3,34);rooSign(R,C,RX(-20)-3,-20);rooSign(R,C,RX(-40)+3,-40);
        [[BEACH[0]-1,-33],[BEACH[0]+.5,-27]].forEach(([x,z],i)=>{C.prop('umbrella',x,z,{color:['#e8457a','#2f6fb0'][i]});C.prop('towel',x+.9,z+.2);});},
      targets:(TT,C)=>{const X=x=>C.CX+x;
        TT.push({x:X(RHX-1.5),z:16,r:1.8,label:'🥧 Coastline Roadhouse · pies and coffee',act:()=>menu('⛽ Coastline Roadhouse','Pies, coffee and cold drinks for the road',[['🥧 Meat pie with sauce',6,20],['🌭 Sausage roll',5,15],['☕ Flat white',4,10],['🧃 Iced coffee in a carton',4,12],['🍦 Choc-top ice-cream',3,8]])});
        TT.push({x:X(RHX-1),z:21.4,r:1.6,label:'⛽ Fill up the tank',act:()=>say([{who:'Kip',text:'Glug glug glug. Full tank, clean windscreen, and the roadhouse cat watching from the bowser.'}])});
        TT.push({x:X(LKD[0]),z:LKD[1]+1,r:1.8,label:'🔭 Coast lookout · look out to sea',act:daily('look',1,'The telescope shows the same blue sea. Come back tomorrow.',()=>{const r=Math.random();
          say(r<.4?['A pod of dolphins rolls through the waves below the dune. One leaps right out!']:r<.7?['Far out, a whale blows a puff of spray. Then a tail, slowly, like a wave goodbye.']:['A sea eagle hangs on the wind right in front of the lookout, then drops like a stone.'],()=>give(T0(()=>rw(15),15),'Coast lookout'));})});
        TT.push({x:X(BEACH[0]-1),z:-30,r:1.8,label:'🏊 Swim at the beach',act:daily('swim',2,'Kip is already salty and sandy. That will do for today.',()=>fadeDo(()=>{S.stamina=Math.min(100,(S.stamina||0)+20);toast('🏊 A cold dip in the Indian Ocean · +20 stamina',2.6);}))});
        TT.push({x:X(RX(46)+3),z:46-1.2,r:1.3,label:'🪧 Read the road sign',act:()=>say(['LANCELIN 30 km · PINNACLES 90 km.','Kip: Road trip! Surfboard on the roof, snacks on the seat. Let’s go!'])});}});
    RT.maps.rcoast={C,roads:[{pts:ROAD,w:4.4},{pts:RH,w:3.6}],sand:true};
    reg({id:'rcoast',zone:'rcoast',name:{en:'Coast Road',th:'ถนนเลียบชายฝั่ง'}});
    EDGES.link('r2fre','e','rcoast','s',{pa:[2125+11,4.2],pb:[6660+RX(45),45],la:'Coast Road north',lb:'Fremantle Station'});}

  /* ======================= Lancelin ======================= */
  {const RX=z=>8+1.5*Math.sin(z*.03),shore=z=>-24+3*Math.sin(z*.06);
    const ROAD=line(RX,54,-54,6),TOWN=[[shore(8)+5,8],[RX(8),8]],JET=8,BOARD=[1,3.6],BAKE=[-6,3.6],STORE=[-13,3.6],TAV=[-8,-9],SBT=[34,-6],SBB=[17,-6];
    const dune=(lx,lz)=>{const e=sm((lx-16)/12);return e*(5.2+2.2*Math.sin(lz*.09+lx*.05)+1.4*Math.cos(lx*.21-lz*.05));};
    const PAL={g0:'#7f8a4c',g1:'#8a945a',g2:'#96a064',g3:'#a2a86c',g4:'#b0b07a',dry:'#cdbf8e',sandW:'#fbf8f0',sand:'#f6f2e6',sandB:'#ece6d4',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c4b89c',rock:'#c8c0aa'};
    const C=EDGEMAP.make({id:'lan2',cx:6780,half:50,title:'Lancelin',eb:'A bay town at the foot of big white dunes',bg:'#f4f0e4',palette:PAL,sea:true,WL:-1.4,run:.22,surf:true,arrive:[RX(42),42],
      note:'Hire a sandboard at Dune Riders, then ride the big white dune.',hm:sea(9),
      terrain:{sandAt:(x,z)=>{const d=x-shore(z);if(d<6)return 1;if(x>14)return sm((x-14)/3);return d<8?1-(d-6)/2:0;}},
      hAt:(lx,lz)=>{const d=lx-shore(lz);if(d<0)return Math.max(-2.6,d*.16);if(d<6)return Math.min(2.04,.06+d*.33);return 2.05+.04*Math.sin(lx*.3+lz*.2)+(lx>RX(lz)+5?dune(lx,lz):0);},
      paths:[{pts:[[shore(8)+1,8],[shore(8)+5,8]],w:1.6},{pts:[[TAV[0],-5.5],[TAV[0],5.5]],w:1.4},{pts:[[-10,20],[-10,40]],w:1.6,kind:'gravel'},{pts:[[RX(-6)+2.4,-6],[SBB[0],SBB[1]]],w:1.4,kind:'gravel'}],
      keepOut:(x,z)=>segD(x,z,ROAD)<4.5||segD(x,z,TOWN)<4||(x>-17&&x<5&&z>-1&&z<17)||(x>-13&&x<-3&&z>-14&&z<-3)||(x>-20&&x<-3&&z>19&&z<40)||x>14,
      trees:[...[[-20,-2],[-8,-2],[-20,18],[-2,18]].map(([x,z])=>({k:'norfolk',x,z,s:.85})),...[[6,30],[6,-30],[-2,46],[8,-44]].map(([x,z],i)=>({k:i%2?'teatree':'saltbush',x,z,s:.9}))],
      fol:{tuft:.4,flower:.15,bush:.2,tree:0},life:{gull:7,pelican:2,swimmer:3,sunbather:3,walker:5,kayak:1,dolphin:1,butterfly:1},
      build:(R,C)=>{
        roadNet(R,C,[{pts:ROAD,type:'country'},{pts:TOWN,type:'street'}],[['ute',0,.3,1,'#e8e4dc'],['hatch',0,.7,-1,'#5aa0c8'],['campervan',0,.1,1],['ute',1,.5,-1,'#3a5a8a']]);
        C.bld({x:STORE[0],z:STORE[1],rot:0,w:6,d:5,floors:1,style:'shop',sign:'BAYSIDE GENERAL STORE',awning:'#3f86d6',wall:'#f2ece0',roof:'skillion',roofColor:'#9aa4a8'});
        C.bld({x:BAKE[0],z:BAKE[1],rot:0,w:6,d:5,floors:1,style:'cafe',sign:'SANDY’S BAKEHOUSE',awning:'#e8a23a',wall:'#f6e6c8',roof:'hip',roofColor:'#b8562e',verandah:true});
        C.bld({x:BOARD[0],z:BOARD[1],rot:0,w:6,d:5,floors:1,style:'shop',sign:'DUNE RIDERS · BOARD HIRE',awning:'#2fb0a0',wall:'#e8f4f2',roof:'skillion',roofColor:'#7a8a94'});
        C.bld({x:TAV[0],z:TAV[1],rot:0,w:8,d:5,floors:1,style:'pub',sign:'BAYSIDE TAVERN',wall:'#f2e6d2',roofColor:'#8a3a2a',verandah:true});
        [[-9,-4.6],[-5.5,-4.6]].forEach(([x,z])=>{C.prop('cafeset',x,z);C.solid(x-.8,z-.8,x+.8,z+.8);});
        /* sandboards on a rack outside Dune Riders */
        {const g=new THREE.Group();g.position.set(BOARD[0]-1.6,C.gH(BOARD[0],BOARD[1]+3),BOARD[1]+3);R.add(g);C.bx(g,2.2,.1,.1,'#7a5a3e',0,1,0);['#e8457a','#2f6fb0','#f2c84a','#5bb48a'].forEach((c,i)=>{const b=C.bx(g,.34,1.3,.05,c,-.75+i*.5,.65,.08);b.rotation.x=-.12;});C.solid(BOARD[0]-2.8,BOARD[1]+2.6,BOARD[0]-.4,BOARD[1]+3.4);}
        /* holiday cabins and caravans south of town */
        [[-16,24],[-9,24],[-16,33],[-9,33]].forEach(([x,z],i)=>C.bld({x,z,rot:0,w:4.4,d:3.6,floors:1,style:'cabin',wall:['#f2e6c8','#cfe2e6','#f4d8c8','#e2ecd0'][i],roofColor:'#7a8a94',verandah:true}));
        C.prop('sign',-3,21,{text:['BAYSIDE','holiday cabins'],rot:0});
        /* the town jetty out into the bay */
        try{const W=C.W=WHARF_ENGINE.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),seaLevel:C.WL,seed:33});
          W.build({x:shore(JET)+.6,z:JET,ang:Math.PI,len:20,width:2.2,deck:.9,beach:3,stop:(x,z)=>C.gH(x,z)>-.05,head:{len:4,width:7},pontoon:false,boats:1,gulls:3,
            style:{deck:'#b89a72',roof:'#2f8ab0',kiosk:'#c8443a',flag:'#2f6fb0',rail:'#a08a6a'},items:{shelter:1,kiosk:0,lamps:1,flag:1,fishTable:1,crabPots:0,crates:1,lifeRing:1,lights:0}});
          R.add(W.root);W.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}catch(e){console.warn('lan2 wharf',e);}
        [['speedboat',-36,-12,.4],['fishingboat',-38,24,-.6]].forEach(([k,x,z,r])=>{try{C.veh(k,x,z,{rot:r});}catch(e){}});
        [[shore(-14)+2,-14],[shore(-22)+2.5,-22]].forEach(([x,z],i)=>{C.prop('umbrella',x,z,{color:['#f2c84a','#e8457a'][i]});C.prop('towel',x+.9,z+.2);});
        /* sandboard start: a flag on the dune top, footprints down the slope */
        {const x=SBT[0],z=SBT[1],y=C.gH(x,z);C.cy(R,.04,2.2,'#e8e8e4',x+.8,y+1.1,z-.8);const f=C.bx(R,.7,.45,.02,'#e8457a',x+1.15,y+1.95,z-.8);f.castShadow=false;}
        C.prop('sign',RX(46)+3,46,{text:['LANCELIN','pop. 700'],rot:0});C.prop('sign',RX(-44)+3,-44,{text:['PINNACLES 60 km','CERVANTES 80 km'],rot:0});rooSign(R,C,RX(-30)+3,-30);},
      targets:(TT,C)=>{const X=x=>C.CX+x,s=ST();
        TT.push({x:X(BAKE[0]),z:BAKE[1]+3.2,r:1.6,label:'🥐 Sandy’s Bakehouse · pies and pastries',act:()=>menu('🥐 Sandy’s Bakehouse','Baked this morning',[['🥧 Steak and pepper pie',6,22],['🥐 Ham and cheese croissant',5,16],['🍰 Vanilla slice',4,12],['☕ Long black',3,8]])});
        TT.push({x:X(STORE[0]),z:STORE[1]+3.2,r:1.5,label:'🍦 Bayside General Store · ice-cream (3 coins)',act:()=>{if(!pay(3))return;eat(10,'a double scoop with sprinkles');}});
        TT.push({x:X(TAV[0]),z:TAV[1]+3.4,r:1.6,label:'🍟 Bayside Tavern · fish and chips (12 coins)',act:()=>{if(!pay(12))return;eat(32,'fish and chips on the verandah');}});
        TT.push({x:X(BOARD[0]+.8),z:BOARD[1]+3.2,r:1.6,label:s.boardDay===RD()?'🏂 Dune Riders · your board is ready':'🏂 Dune Riders · hire a sandboard (8 coins today)',act:()=>{
          if(s.boardDay===RD()){say([{who:'Sunny',text:'Wax on the base, lean back, and keep your weight centred. The big dune is straight up the track, past the road!'}]);return;}
          if(!s.metSunny){s.metSunny=1;say([{who:'Sunny',text:'G’day! First time on the dunes? Best fun you can have on a slope without snow.'},{who:'Sunny',text:'Eight coins for the day. Walk up past the flag, sit or stand, and ride it down. Easy!'}],()=>hire());return;}hire();
          function hire(){if(!pay(8))return;s.boardDay=RD();save();toast('🏂 Sandboard hired for today · the big dune is east of the road',3);}}});
        TT.push({x:X(SBT[0]),z:SBT[1],r:2,label:'🏂 Ride the big dune',act:()=>sandboard(C)});
        {let e=null;try{e=C.W&&C.W.spots&&C.W.spots.end;}catch(er){}if(e)TT.push({x:X(e[0]),z:e[1],r:1.8,label:'🎣 Fish off the Lancelin jetty',act:()=>startFishing({name:'the end of the Lancelin jetty'})});}
        TT.push({x:X(shore(-18)+1.6),z:-18,r:1.8,label:'🏊 Swim in the bay',act:daily('lswim',2,'Kip has had two swims already. The water will be here tomorrow.',()=>fadeDo(()=>{S.stamina=Math.min(100,(S.stamina||0)+20);toast('🏊 Calm, clear water inside the reef · +20 stamina',2.6);}))});}});
    /* the sandboard run: a tap game while Kip slides down the dune */
    function sandboard(C){const s=ST();if(s.boardDay!==RD()){say([{who:'Kip',text:'I need a sandboard first. Dune Riders in town hires them out.'}]);return;}
      const k=s.sb||(s.sb={d:-1,c:0});if(k.d!==RD()){k.d=RD();k.c=0;}if(k.c>=3){say([{who:'Kip',text:'Three runs! My legs are jelly and there is sand in my ears. Tomorrow.'}]);return;}
      const run=(hits,N)=>{k.c++;const x0=C.CX+SBT[0],x1=C.CX+SBB[0],z=SBT[1];transit=true;let t=0;const D=2.4,lt0=performance.now();
        const step=()=>{t=(performance.now()-lt0)/1000;const u=Math.min(1,t/D),e=u*u*(3-2*u);player.x=x0+(x1-x0)*e;player.z=z+Math.sin(u*9)*.6*(1-u);try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(er){}try{updateCamera(.016);}catch(er){}
          if(u<1){requestAnimationFrame(step);return;}transit=false;const st=hits>=N?3:hits>=N-1?2:1;s.sbBest=Math.max(s.sbBest||0,st);give(T0(()=>rw(6+5*st),6+5*st),'Sandboard run '+'★'.repeat(st)+'☆'.repeat(3-st));};
        requestAnimationFrame(step);};
      const B=window.__TIMBER&&__TIMBER.beat;if(B)B({icon:'🏂',title:'Sandboard run',hint:'Tap as each bump reaches the ring to keep your balance',btn:'Balance!',n:5,gap:.75,speed:.4,need:2,win:'What a ride!',hitText:'Smooth!'},run);else run(4,5);}
    RT.maps.lan2={C,roads:[{pts:ROAD,w:4.4},{pts:TOWN,w:3.6}],sand:true};RT.SB=sandboard;
    reg({id:'lan2',zone:'lan2',kind:'town',name:{en:'Lancelin',th:'แลนเซอลิน'}});
    EDGES.link('rcoast','n','lan2','s',{pa:[6660+8+3*Math.sin(-45*.045),-45],pb:[6780+RX(45),45],la:'Lancelin',lb:'Coast Road south'});}

  /* ======================= The Pinnacles ======================= */
  {const WX=-38,THRU=[[WX,54],[WX,-54]],ACC=[[WX,34],[-6,34]],LOOP=[[1,31],[2,24],[10,22],[24,10],[27,-12],[16,-30],[2,-34],[-12,-24],[-17,-4],[-12,14],[-8,24]];
    const DC=[-14,27.5],LKH=[6,-40],RANGER=[-7.5,30.6];
    const NAMED=[[14,8,'The Tower',4.6,1.3],[-4,-14,'The Camel',3.4,2.2],[20,-20,'The Twins',4,1.2],[-10,4,'The Mushroom',3,1.8],[4,-26,'The Thumb',3.8,1.1]];
    const PAL={g0:'#a8a060',g1:'#b4a866',g2:'#c0ac6a',g3:'#c8b070',g4:'#d0b878',dry:'#d8be80',sandW:'#f2d892',sand:'#ebcd7c',sandB:'#dcb864',path:'#d8bc84',pathE:'#c0a06a',gravel:'#c8ad78',rock:'#e2cfa0'};
    const C=EDGEMAP.make({id:'pin2',cx:6900,half:50,title:'The Pinnacles',eb:'Thousands of limestone spires in yellow sand',bg:'#ecd28a',palette:PAL,arrive:[WX,42],
      note:'Drive the loop through the spires · the lookout is on the hill at the top.',
      terrain:{sandAt:(x,z)=>(x<WX+6&&z>20)||(x<-20&&z>30)?.3:1},
      hAt:(lx,lz)=>{let h=2.08+.28*Math.sin(lx*.11)*Math.cos(lz*.09)+.2*Math.sin(lx*.05+lz*.07);h+=2.4*Math.exp(-((lx-LKH[0])**2+(lz-LKH[1])**2)/70);return h;},
      paths:[{pts:[[2,-34],[LKH[0],LKH[1]+2]],w:1.4,kind:'gravel'},{pts:[[-6,34],[-6,30.6]],w:1.6}],
      keepOut:(x,z)=>segD(x,z,THRU)<4.5||segD(x,z,ACC)<4||segD(x,z,LOOP)<3.6||(x>-22&&x<2&&z>22&&z<40),
      trees:[...[[-46,40],[-44,10],[-30,46],[-46,-20],[-30,-44],[44,44],[46,-30],[40,30]].map(([x,z],i)=>({k:i%3?'saltbush':'teatree',x,z,s:.8}))],
      fol:{tuft:.2,flower:.12,bush:.12,tree:0},life:{kangaroo:4,flock:2,butterfly:1},
      build:(R,C)=>{
        roadNet(R,C,[{pts:THRU,type:'country'},{pts:ACC,type:'street'},{pts:LOOP,type:'gravel'}],[['campervan',0,.3,1],['suv',0,.7,-1,'#e8e4dc'],['hatch',2,.4,1,'#d86a3a']]);
        C.bld({x:DC[0],z:DC[1],rot:0,w:12,d:6,floors:1,style:'bigbox',sign:'DESERT DISCOVERY CENTRE',wall:'#e8d2a6',roofColor:'#8a6a4a'});
        {const pm=new THREE.MeshLambertMaterial({color:'#b8a888'});C.plane(R,12,5,pm,-1,C.gH(-1,36.6)+.04,36.6);}
        [['ute',-5,36.6,'#f4f2ea'],['rangerlux',-2,36.6,'#3a4048'],['campervan',2.4,36.6,null]].forEach(([k,x,z,c])=>{try{C.veh(k,x,z,{rot:Math.PI/2,color:c});}catch(e){}C.solid(x-.9,z-1.6,x+.9,z+1.6);});
        C.prop('sign',WX+3.4,38,{text:['THE PINNACLES','Desert Discovery Centre →'],rot:0});C.prop('sign',WX+3.4,-44,{text:['CERVANTES 19 km'],rot:0});C.prop('sign',-6,21,{text:['LOOP DRIVE','one way · 10 km/h'],rot:0});
        [[-20,31.5],[-17,31.5]].forEach(([x,z])=>{C.prop('picnic',x,z);C.solid(x-.9,z-.6,x+.9,z+.6);});
        /* the lookout deck on the hill */
        {const y=C.gH(LKH[0],LKH[1]);const D=new THREE.Mesh(new THREE.BoxGeometry(5,.2,3.4),C.planks(5,3.4,'#a88660','#6e5038'));D.position.set(LKH[0],y+.25,LKH[1]);D.castShadow=D.receiveShadow=true;R.add(D);C.deck(LKH[0]-2.5,LKH[1]-1.7,LKH[0]+2.5,LKH[1]+1.7,y+.36);
          C.prop('bench',LKH[0],LKH[1]-1);C.prop('sign',LKH[0]+3.2,LKH[1]+2.2,{text:['DESERT LOOKOUT'],rot:0});}
        /* the spires: one instanced mesh, tapered lumpy limestone */
        const lo=gq().startsWith('l'),me=gq().startsWith('m');const NP=lo?170:me?280:420;const r=rnd(77);
        const geo=new THREE.CylinderGeometry(.22,.5,1,7,4);{const P=geo.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i),a=Math.atan2(P.getZ(i),P.getX(i)),k=1+.18*Math.sin(a*3+y*7)+.12*Math.sin(y*13);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k);if(y>.45)P.setY(i,y+.08*Math.sin(a*2));}geo.translate(0,.5,0);geo.computeVertexNormals();}
        const mat=new THREE.MeshLambertMaterial({color:'#ffffff'});const IM=new THREE.InstancedMesh(geo,mat,NP+NAMED.length);IM.castShadow=true;IM.receiveShadow=true;
        const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),col=new THREE.Color(),eu=new THREE.Euler();
        const PIL=C.PIL=[],GRID={};const cell=(x,z)=>Math.floor(x/3)+','+Math.floor(z/3);
        const put=(x,z,h,w,i,c)=>{eu.set((r()-.5)*.12,r()*6.28,(r()-.5)*.12);q.setFromEuler(eu);sc.set(w,h,w*(.8+r()*.4));ps.set(x,C.gH(x,z)-.15,z);m4.compose(ps,q,sc);IM.setMatrixAt(i,m4);col.set(c);IM.setColorAt(i,col);
          const rr=.46*w;PIL.push([x,z,rr]);for(const dx of[-1,0,1])for(const dz of[-1,0,1]){const k=Math.floor(x/3)+dx+','+(Math.floor(z/3)+dz);(GRID[k]||(GRID[k]=[])).push([x,z,rr]);}};
        let n=0;for(let tries=0;n<NP&&tries<NP*8;tries++){const x=-46+r()*92,z=-46+r()*92;if(x<WX+6||(x>-24&&x<4&&z>20)||segD(x,z,LOOP)<3.2||segD(x,z,ACC)<3.5||Math.hypot(x-LKH[0],z-LKH[1])<6||NAMED.some(p=>Math.hypot(x-p[0],z-p[1])<3))continue;
          if(PIL.some(p=>Math.hypot(x-p[0],z-p[1])<1.4))continue;const h=.6+Math.pow(r(),1.6)*2.6,w=.55+r()*.7;put(x,z,h,w,n,['#ead6a2','#e2c890','#f0dcae','#d8bc84','#e8cf98'][(r()*5)|0]);n++;}
        NAMED.forEach(([x,z,nm,h,w],i)=>{put(x,z,h,w,n+i,'#f2e0b0');});IM.count=n+NAMED.length;IM.instanceMatrix.needsUpdate=true;if(IM.instanceColor)IM.instanceColor.needsUpdate=true;IM.__pxSkip=1;R.add(IM);C.GRID=GRID;
        /* little name boards by the five named spires */
        NAMED.forEach(([x,z,nm])=>C.prop('sign',x+1.6,z+1.4,{text:[nm],rot:0}));},
      targets:(TT,C)=>{const X=x=>C.CX+x,s=ST();
        TT.push({x:X(RANGER[0]),z:RANGER[1]+1,r:1.6,label:'🧢 Talk to Ranger Wren',act:()=>{if(!s.wren){s.wren=1;save();say([{who:'Ranger Wren',text:'Welcome to the Pinnacles! Thousands of limestone spires, some taller than a car, standing in the yellow sand.'},
          {who:'Ranger Wren',text:'Drive the loop slowly, it’s one way. Five spires have names: find the Tower, the Camel, the Twins, the Mushroom and the Thumb and snap a photo of each.'},{who:'Ranger Wren',text:'And come back after dark. Out here there’s no town light at all. The stars are unreal.'}]);return;}
          say([{who:'Ranger Wren',text:['Stay on the track with the car, mate. The sand is softer than it looks.','The spires formed from old seashells, long, long ago. Sand blew away and left them standing.','Kangaroos love the shade of the big spires at midday.'][RD()%3]}]);}});
        TT.push({x:X(DC[0]+3),z:DC[1]+3.8,r:1.6,label:'☕ Discovery Centre café',act:()=>menu('🏜️ Desert Discovery Centre','Café and gift shop',[['🥪 Salad roll',5,16],['🧁 Quandong muffin',4,12],['☕ Cappuccino',4,10],['🧃 Cold mango juice',3,9]])});
        const ph=s.pinph||(s.pinph={});NAMED.forEach(([x,z,nm])=>TT.push({x:X(x),z:z+2,r:1.8,label:(ph[nm]?'✅ ':'📷 ')+'Photo · '+nm,act:()=>{if(ph[nm]){toast('📷 '+nm+' is already in your photos',1.8);return;}ph[nm]=1;const n=NAMED.filter(p=>ph[p[2]]).length;toast('📷 '+nm+' · '+n+'/5 named spires',2.4);
          if(n===5&&!ph.__done){ph.__done=1;setTimeout(()=>give(T0(()=>rw(40),40),'All five named spires'),1200);}save();}}));
        TT.push({x:X(LKH[0]),z:LKH[1]+1,r:1.8,label:NT()>.5?'✨ Stargaze from the lookout':'🌄 Desert lookout',act:()=>{if(NT()>.5){daily('stars',1,'Kip has already counted a million stars tonight.',()=>say(['No town lights, no moon. The Milky Way pours across the sky over the spires like spilt sugar.','A shooting star! Kip makes a wish for the café.'],()=>give(T0(()=>rw(20),20),'Stargazing at the Pinnacles')))();}
          else say(['From the hill the spires go on and on to the edge of the sky, yellow and cream in the heat. Come back after dark for the stars.']);}});}});
    /* the spires block walking and driving (a grid of circles) */
    {const K=C.K,w0=K.walk;K.walk=(x,z)=>{if(C.GRID){const lx=x-C.CX,lz=z-C.CZ,L=C.GRID[Math.floor(lx/3)+','+Math.floor(lz/3)];if(L)for(const p of L)if(Math.hypot(lx-p[0],lz-p[1])<p[2])return false;}return w0(x,z);};}
    RT.maps.pin2={C,roads:[{pts:THRU,w:4.4},{pts:ACC,w:3.6},{pts:LOOP,w:3.4}],sand:true};
    reg({id:'pin2',zone:'pin2',name:{en:'The Pinnacles',th:'เดอะพินนาเคิลส์'}});
    EDGES.link('lan2','n','pin2','s',{pa:[6780+8+1.5*Math.sin(-45*.03),-45],pb:[6900+WX,45],la:'The Pinnacles',lb:'Lancelin'});
    EDGES.link('pin2','n','cer2','s',{pa:[6900+WX,-45],pb:[6540+26,45],la:'Cervantes',lb:'The Pinnacles'});}

  /* ======================= Kip's car ======================= */
  const CAR={on:false,g:null,root:null,x:0,z:0,h:Math.PI/2,kind:'pipmini'};RT.car=CAR;
  const gY=(x,z)=>T0(()=>groundY(x,z),0);
  function build(){if(CAR.g)return true;try{const VG=new THREE.Group();VG.name='kipCar';scene.add(VG);CAR.root=VG;
      CAR.VE=VehicleEngine.create({scene:VG,heightAt:gY,gammaOut:true,seed:9});const v=CAR.VE.add(ST().car||CAR.kind,0,0,{color:'#d8443a',plate:'KIP·01',roof:'surf'});CAR.v=v;CAR.g=v.g;VG.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});return true;}catch(e){console.warn('roadtrip car',e);return false;}}
  function sit(){if(!CAR.g)return;CAR.g.position.set(CAR.x,gY(CAR.x,CAR.z),CAR.z);CAR.g.rotation.y=CAR.h;}
  const onRoad=(x,z)=>{const M=RT.maps[zoneOf(x)];if(!M)return false;const lx=x-M.C.CX,lz=z-M.C.CZ;return M.roads.some(r=>segD(lx,lz,r.pts)<r.w/2+.4);};
  const fourWD=()=>/rangerlux|ute|suv/.test(ST().car||CAR.kind);
  RT.speed=(x,z)=>onRoad(x,z)?2.6:fourWD()?1.4:.8;
  function kipShow(v){try{player.mesh.visible=v;}catch(e){}try{player.blob.visible=v;}catch(e){}}
  function mount(){if(!build())return;CAR.on=true;player.carry=null;player.x=CAR.x;player.z=CAR.z;kipShow(false);try{if(CAR.zm0==null){CAR.zm0=zm;zm=Math.max(zm,1.3);}}catch(e){}}
  function park(quiet){CAR.on=false;player.bike=false;kipShow(true);try{if(CAR.zm0!=null){zm=CAR.zm0;CAR.zm0=null;}}catch(e){}
    if(quiet)return;const sx=-Math.sin(CAR.h),sz=-Math.cos(CAR.h);let p=[CAR.x+sx*1.4,CAR.z+sz*1.4];try{p=freeNear(p[0],p[1]);}catch(e){}player.x=p[0];player.z=p[1];toast('🅿️ Parked',1.4);}
  RT.mount=mount;RT.park=park;
  /* driving: the normal movement at bike speed, then stretched by the road/sand factor; the car turns the way it goes */
  const _up=updatePlayer;updatePlayer=function(dt){if(!CAR.on)return _up.apply(this,arguments);const px=player.x,pz=player.z;player.bike=true;const r=_up.apply(this,arguments);
    try{player.bikeMesh.visible=false;}catch(e){}kipShow(false);let dx=player.x-px,dz=player.z-pz;const d=Math.hypot(dx,dz);
    if(d>1e-4){const M=RT.speed(px,pz);const tx=px+dx*M,tz=pz+dz*M;if(M<=1||!blocked(tx,tz)){player.x=tx;player.z=tz;}dx=player.x-px;dz=player.z-pz;
      const t=Math.atan2(-dz,dx);let a=t-CAR.h;a=Math.atan2(Math.sin(a),Math.cos(a));CAR.h+=a*Math.min(1,(dt||.016)*7);}
    CAR.x=player.x;CAR.z=player.z;sit();return r;};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{const z=zoneOf(player.x);if(!RT.ids.includes(z))return T;
      if(CAR.on){const keep=T.filter(t=>t.edge);return keep.concat([{x:player.x,z:player.z,r:3,label:'🅿️ Park the car',act:()=>park()}]);}
      if(CAR.g&&CAR.root.visible)T.push({x:CAR.x,z:CAR.z,r:2.2,label:'🚗 Drive Kip’s car',act:mount});}catch(e){console.warn('roadtrip targets',e);}return T;};
  /* zone changes: into a road map from outside = in the car; road map to road map = the car comes along; out of the road maps = parked at the station */
  let lastZ=null;
  setInterval(()=>{try{const z=zoneOf(player.x);if(CAR.on){CAR.x=player.x;CAR.z=player.z;}
      if(z!==lastZ){const was=lastZ;lastZ=z;const inR=RT.ids.includes(z);
        if(!inR){if(CAR.on)park(true);if(CAR.root)CAR.root.visible=false;}
        else if(build()){CAR.root.visible=true;CAR.h=player.z>0?Math.PI/2:-Math.PI/2;
          if(was&&RT.ids.includes(was)&&!CAR.on){const p=T0(()=>freeNear(player.x+2,player.z),[player.x+2,player.z]);CAR.x=p[0];CAR.z=p[1];}else{CAR.x=player.x;CAR.z=player.z;if(!CAR.on){mount();if(!ST().drove){ST().drove=1;save();setTimeout(()=>toast('🚗 Kip’s car · drive with the walk stick · Park to get out',3.4),900);}}}sit();}}
      /* the road gates catch the car a little wider than a walker (it moves fast) */
      if(CAR.on&&!transit&&!overlay&&RT.ids.includes(z))EDGES.gates.forEach(g=>{if(g.k!==z||!g.at||g.armed===false)return;if(Math.hypot(player.x-g.at[0],player.z-g.at[1])<2.6)EDGES.go(g);});}catch(e){}},120);
  /* the Look Lab drop: Kip in his car at the start of the Coast Road */
  if(/[?&#]roadtrip\b/.test(Q)&&!EDGES.drop)(function drop(){try{if(running&&!overlay&&!dlgOpen()&&!transit&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){RT.went=1;const a=TRIPS.rcoast?TRIPS.rcoast.K.arrive:null;
      if(a){EDGES.hop(a[0],a[1],'🚗 Coast Road · drive north','rcoast');return;}}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('roadtrip',e);}})();
