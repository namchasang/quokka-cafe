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
// Driving: the normal walk stick moves the car, 1.5 x Kip's bike speed on a road, .8 on sand (4WD 1.4);
// '🅿️ Park the car' gets out, '🚗 Drive Kip's car' gets back in. Leaving the road maps parks the car at the station.
// ROADTRIP_LIVE=false; ?roadtrip drops Kip in the car at the start of the Coast Road; window.__ROADTRIP. Next free strip x 6960.
var ROADTRIP_LIVE=true;/* live 14 Dec 2026 (Paul: 'เอา map ขึ้นเกมได้ และเขียนเควสเพื่อเปิด map'); each map opens through Dusty's quest 'Road Trip North' */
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
  /* a roadside stop: a sealed car park (no bay lines, Paul 14 Dec 2026), and either a fuel station (canopy, bowsers, shop) or a rest area
     (toilet block, picnic shelters, info board). box = [x1,z1,x2,z2] local; the def's hAt keeps it flat (flatIn). */
  const pad=(R,C,b,col)=>{const w=b[2]-b[0],d=b[3]-b[1],x=(b[0]+b[2])/2,z=(b[1]+b[3])/2,y=C.gH(x,z);const m=C.plane(R,w,d,new THREE.MeshLambertMaterial({color:col||'#5f6268'}),x,y+.035,z);m.__pxSkip=1;
    [[b[0],b[1],b[2],b[1]],[b[0],b[3],b[2],b[3]],[b[0],b[1],b[0],b[3]],[b[2],b[1],b[2],b[3]]].forEach(([x1,z1,x2,z2])=>{const k=C.bx(R,Math.max(.12,x2-x1),.1,Math.max(.12,z2-z1),'#c9c4b8',(x1+x2)/2,y+.06,(z1+z2)/2);k.castShadow=false;});return y;};
  const fuelStop=(R,C,o)=>{const b=o.box,cx=(b[0]+b[2])/2;pad(R,C,b);
    C.bld({x:o.shop[0],z:o.shop[1],rot:0,w:8,d:5,floors:1,style:'shop',sign:o.name,awning:o.col||'#d8443a',wall:'#f2ece0',roof:'skillion',roofColor:'#9aa4a8'});
    const g=new THREE.Group();g.position.set(o.can[0],C.gH(o.can[0],o.can[1]),o.can[1]);R.add(g);[[-3.2,-1.7],[3.2,-1.7],[-3.2,1.7],[3.2,1.7]].forEach(([a,z])=>C.bx(g,.22,3,.22,'#e8e8e4',a,1.5,z));
    C.bx(g,7.8,.36,4.6,o.col||'#d8443a',0,3.15,0);C.bx(g,8,.1,4.8,'#f4f2ee',0,2.92,0);[-2,0,2].forEach(x=>{C.bx(g,.6,1.2,.4,'#f2f0ea',x,.6,0);C.bx(g,.5,.3,.42,o.col||'#d8443a',x,1.1,0);C.bx(g,.04,.5,.04,'#2a2a2e',x+.22,.85,.22);});
    C.solid(o.can[0]-2.4,o.can[1]-.3,o.can[0]+2.4,o.can[1]+.3);
    {const a=new THREE.Group();a.position.set(b[2]-1,C.gH(b[2]-1,b[1]+1),b[1]+1);R.add(a);C.bx(a,.5,1.3,.4,'#3a7ad0',0,.65,0);C.bx(a,.36,.2,.05,'#f2f2ea',0,1.05,.21);C.solid(b[2]-1.4,b[1]+.6,b[2]-.6,b[1]+1.4);}
    C.prop('sign',o.sign[0],o.sign[1],{text:[o.name,'fuel · food · air'],rot:0});(o.cars||[]).forEach(([k,x,z,r,c])=>{try{C.veh(k,x,z,{rot:r,color:c});}catch(e){}C.solid(x-1,z-1.6,x+1,z+1.6);});};
  const restArea=(R,C,o)=>{const b=o.box;pad(R,C,b);
    C.bld({x:o.wc[0],z:o.wc[1],rot:0,w:4.6,d:3.4,floors:1,style:'kiosk',sign:'TOILETS',awning:'#5a8a6a',wall:'#e8e2d2'});
    o.shelters.forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,C.gH(x,z),z);R.add(g);[[-1.7,-1.2],[1.7,-1.2],[-1.7,1.2],[1.7,1.2]].forEach(([a,c])=>C.bx(g,.14,2.4,.14,'#6e4e2e',a,1.2,c));
      const rf=C.bx(g,4.2,.16,3.2,'#2f6a5a',0,2.5,0);rf.rotation.z=.05;C.prop('picnic',x,z);C.solid(x-1,z-.7,x+1,z+.7);});
    {const g=new THREE.Group();g.position.set(o.info[0],C.gH(o.info[0],o.info[1]),o.info[1]);R.add(g);C.bx(g,.12,1.6,.12,'#6e4e2e',-.9,.8,0);C.bx(g,.12,1.6,.12,'#6e4e2e',.9,.8,0);C.bx(g,2.2,1.1,.12,'#2f5a8a',0,1.55,0);C.bx(g,2,.9,.02,'#f2ead8',0,1.55,.07);C.bx(g,2.5,.12,.5,'#6e4e2e',0,2.18,0);C.solid(o.info[0]-1.1,o.info[1]-.3,o.info[0]+1.1,o.info[1]+.3);}
    C.prop('bin',o.wc[0]+3,o.wc[1]+1.6);C.prop('tap',o.wc[0]-3,o.wc[1]+1.8);C.prop('sign',o.sign[0],o.sign[1],{text:['REST AREA','toilets · picnic · 24 h'],rot:0});
    (o.cars||[]).forEach(([k,x,z,r,c])=>{try{C.veh(k,x,z,{rot:r,color:c});}catch(e){}C.solid(x-1,z-1.8,x+1,z+1.8);});};
  const stopTargets=(TT,C,o,kind)=>{const X=x=>C.CX+x;
    if(kind==='fuel'){TT.push({x:X(o.shop[0]),z:o.shop[1]+3.2,r:1.6,label:'🥧 '+o.name+' · food and drinks',act:()=>menu('⛽ '+o.name,'Hot food, cold drinks, ice',[['🥧 Meat pie with sauce',6,20],['🍔 Roadhouse burger',9,28],['☕ Flat white',4,10],['🧃 Iced coffee in a carton',4,12],['🍦 Choc-top ice-cream',3,8]])});
      TT.push({x:X(o.can[0]),z:o.can[1]+1.6,r:2,label:'⛽ Fill up the tank',act:()=>say([{who:'Kip',text:'Glug glug glug. Full tank, clean windscreen, and a cheeky look at the snack shelf.'}])});
      TT.push({x:X(o.box[2]-1),z:o.box[1]+1.8,r:1.4,label:'🛞 Air and water · check the tyres',act:()=>say([{who:'Kip',text:'Tyres pumped, radiator topped up. Ready for the long straight road.'}])});}
    else{TT.push({x:X(o.shelters[0][0]),z:o.shelters[0][1]+1.4,r:1.8,label:'🧺 Rest under the shelter',act:daily('rest'+C.k,2,'Kip has had a good rest here today. Time to hit the road.',()=>fadeDo(()=>{S.stamina=Math.min(100,(S.stamina||0)+25);S.time=(S.time||0)+30;toast('🧺 A sandwich, a stretch and a nap in the shade · +25 stamina',2.8);}))});
      TT.push({x:X(o.wc[0]),z:o.wc[1]+2.4,r:1.6,label:'🚻 Toilets and a cold tap',act:()=>{S.stamina=Math.min(100,(S.stamina||0)+3);toast('🚰 A splash of cold water · +3 stamina',2);}});
      TT.push({x:X(o.info[0]),z:o.info[1]+1.2,r:1.5,label:'🗺️ Read the info board',act:()=>say(o.tips)});}};
  const sea=(lim)=>h=>h>=2?Math.min(lim,(h-2)*.7):h>0?-1.26+h/2*1.26:-1.4+h*.8;

  /* ======================= Coast Road ======================= */
  {const RX=z=>8+3*Math.sin(z*.045),shore=z=>-20+2.5*Math.sin(z*.07+1);
    const ROAD=line(RX,54,-54,6),RH=[[RX(16),16],[RX(16)+9,16],[RX(16)+9,22]],LK=[RX(-8),-8],LKD=[-9,-8],BEACH=[shore(-30)+3,-30],RHX=RX(16)+13;
    const RX0=RX(-30),REST={box:[RX0+3.6,-37,RX0+19,-25],wc:[RX0+15.5,-38.8],shelters:[[RX0+8,-38.4],[RX0+12,-22.4]],info:[RX0+5.2,-38.8],sign:[RX0+3.4,-22.6],
      cars:[['campervan',RX0+9,-31,Math.PI/2],['ute',RX0+14.5,-31,-Math.PI/2,'#e8e4dc']],tips:['COAST ROAD REST AREA. Driver reviver: stop, revive, survive. Take a break every two hours.','Watch for kangaroos at dawn and dusk. They feed beside the road and jump out without warning.','Lancelin 18 km · the dunes and the bay are worth the stop.']},RHPAD=[RHX-6,15.2,RHX+11,23.6];
    const flat=(lx,lz)=>(lx>REST.box[0]-2&&lx<REST.box[2]+2&&lz>-41&&lz<REST.box[3]+2)||(lx>RHPAD[0]-2&&lx<RHPAD[2]+2&&lz>9&&lz<RHPAD[3]+2);
    const PAL={g0:'#7a8a4a',g1:'#86925a',g2:'#929a62',g3:'#9aa26a',g4:'#a6aa72',dry:'#c8b888',sandW:'#efe6d2',sand:'#f4ecda',sandB:'#e6dcc6',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c0b49a',rock:'#c8bfa8'};
    const C=EDGEMAP.make({id:'rcoast',cx:6660,half:50,title:'Coast Road',eb:'The coast highway north, sea on the left',bg:'#e8e0c8',palette:PAL,sea:true,WL:-1.4,run:.24,surf:true,arrive:[RX(42),42],
      note:'Drive north to Lancelin · the roadhouse has pies and coffee.',hm:sea(2.4),
      terrain:{sandAt:(x,z)=>{const d=x-shore(z);return d<6?1:d<9?1-(d-6)/3:0;}},
      hAt:(lx,lz)=>{const d=lx-shore(lz);if(d<0)return Math.max(-2.6,d*.16);if(d<6)return Math.min(2.04,.06+d*.33);
        const rd=Math.abs(lx-RX(lz));let h=2.05+.05*Math.sin(lx*.3+lz*.2);
        if(lx<RX(lz)-5)h+=sm((d-6)/4)*(1.1+.7*Math.sin(lz*.13+lx*.2))*sm((rd-5)/4);
        if(lx>RX(lz)+5&&!flat(lx,lz))h+=sm((rd-5)/8)*(.6+.5*Math.sin(lz*.08)+.04*(lx-RX(lz)));
        if(Math.hypot(lx-LKD[0],lz-LKD[1])<5)h=Math.max(h,2.05+1.6*sm((5-Math.hypot(lx-LKD[0],lz-LKD[1]))/3));return h;},
      paths:[{pts:[[LK[0],LK[1]],[LKD[0]+1,LKD[1]]],w:1.4,kind:'gravel'},{pts:[[RX(-30),-30],[BEACH[0],-30]],w:1.6,kind:'gravel'}],
      keepOut:(x,z)=>segD(x,z,ROAD)<4.5||segD(x,z,RH)<5||flat(x,z)||segD(x,z,[[RX0,-31],[REST.box[0],-31]])<3||Math.hypot(x-LKD[0],z-LKD[1])<6||segD(x,z,[[LK[0],LK[1]],[LKD[0],LKD[1]]])<2.5,
      trees:[...[[34,-40],[30,-12],[36,30],[24,44],[40,4],[26,-30],[44,-24]].map(([x,z],i)=>({k:i%2?'teatree':'saltbush',x,z,s:.9})),...[[18,-44],[20,36],[38,-2]].map(([x,z])=>({k:'pep',x,z,s:.8}))],
      fol:{tuft:.5,flower:.25,bush:.35,tree:0},life:{gull:6,pelican:2,swimmer:2,sunbather:2,kangaroo:3,dolphin:1,butterfly:2},
      build:(R,C)=>{
        pad(R,C,RHPAD,'#66696e');restArea(R,C,REST);
        roadNet(R,C,[{pts:ROAD,type:'country'},{pts:RH,type:'street'},{pts:[[RX0,-31],[REST.box[0]+.5,-31]],type:'street'}],[['ute',0,.15,1,'#f4f2ea'],['campervan',0,.55,-1],['sedan',0,.8,1,'#3a5a8a'],['suv',0,.35,-1,'#7a8a6a']]);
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
        stopTargets(TT,C,REST,'rest');
        TT.push({x:X(RX(46)+3),z:46-1.2,r:1.3,label:'🪧 Read the road sign',act:()=>say(['LANCELIN 30 km · PINNACLES 90 km.','Kip: Road trip! Surfboard on the roof, snacks on the seat. Let’s go!'])});}});
    RT.maps.rcoast={rh:[RHX-1.5,16],C,roads:[{pts:ROAD,w:4.4},{pts:RH,w:3.6},{pts:[[RX0,-31],[REST.box[0],-31]],w:3.6},{pts:[[REST.box[0],-31],[REST.box[2],-31]],w:12},{pts:[[RHPAD[0],19.4],[RHPAD[2],19.4]],w:8.4}],sand:true};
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
          if(u<1){requestAnimationFrame(step);return;}transit=false;const st=hits>=N?3:hits>=N-1?2:1;s.sbBest=Math.max(s.sbBest||0,st);give(T0(()=>rw(6+5*st),6+5*st),'Sandboard run '+'★'.repeat(st)+'☆'.repeat(3-st));if(RT.qStep&&RT.qStep()===2)setTimeout(()=>RT.qAdv([{who:'Kip',text:'WHEEE! Sand in my fur, sand in my ears, best thing ever!'},{who:'Sunny',text:'Ha! Natural. If you keep going north, the Pinnacles are an hour up the road. Weird and wonderful.'}],'pin2'),1500);};
        requestAnimationFrame(step);};
      const B=window.__TIMBER&&__TIMBER.beat;if(B)B({icon:'🏂',title:'Sandboard run',hint:'Tap as each bump reaches the ring to keep your balance',btn:'Balance!',n:5,gap:.75,speed:.4,need:2,win:'What a ride!',hitText:'Smooth!'},run);else run(4,5);}
    RT.maps.lan2={sbt:SBT,C,roads:[{pts:ROAD,w:4.4},{pts:TOWN,w:3.6}],sand:true};RT.SB=sandboard;
    reg({id:'lan2',zone:'lan2',kind:'town',name:{en:'Lancelin',th:'แลนเซอลิน'}});
    EDGES.link('rcoast','n','lan2','s',{pa:[6660+8+3*Math.sin(-45*.045),-45],pb:[6780+RX(45),45],la:'Lancelin',lb:'Coast Road south'});}

  /* ======================= The Pinnacles ======================= */
  {const WX=-38,THRU=[[WX,54],[WX,-54]],ACC=[[WX,34],[-6,34]],LOOP=[[1,31],[2,24],[10,22],[24,10],[27,-12],[16,-30],[2,-34],[-12,-24],[-17,-4],[-12,14],[-8,24]];
    const DC=[-14,27.5],LKH=[6,-40],RANGER=[-7.5,30.6];
    const FUEL={name:'DESERT ROADHOUSE',col:'#e0802a',box:[-34.6,-21,-18,-6],shop:[-23,-24.2],can:[-27,-12.4],sign:[-33,-4.4],cars:[['ute',-20.4,-17,0,'#f4f2ea'],['campervan',-33,-17.5,0]]},
      PREST={box:[-34.6,4,-22,14],wc:[-24.6,1.6],shelters:[[-31,1.8],[-28,16.2]],info:[-34,16.4],sign:[-33.4,16.8],cars:[['sedan',-26.6,9,Math.PI/2,'#8a2a2a']],
        tips:['PINNACLES REST AREA. Water, toilets and shade. Carry extra water in the desert.','Emus and kangaroos cross this road. Slow down after dark.','Cervantes 19 km north · Lancelin 60 km south.']};
    const flatP=(lx,lz)=>(lx>-36.5&&lx<-16&&lz>-27&&lz<-4)||(lx>-36.5&&lx<-20&&lz>-1&&lz<19);
    const NAMED=[[14,8,'The Tower',4.6,1.3],[-4,-14,'The Camel',3.4,2.2],[20,-20,'The Twins',4,1.2],[-10,4,'The Mushroom',3,1.8],[4,-26,'The Thumb',3.8,1.1]];
    const PAL={g0:'#a8a060',g1:'#b4a866',g2:'#c0ac6a',g3:'#c8b070',g4:'#d0b878',dry:'#d8be80',sandW:'#f2d892',sand:'#ebcd7c',sandB:'#dcb864',path:'#d8bc84',pathE:'#c0a06a',gravel:'#c8ad78',rock:'#e2cfa0'};
    const C=EDGEMAP.make({id:'pin2',cx:6900,half:50,title:'The Pinnacles',eb:'Thousands of limestone spires in yellow sand',bg:'#ecd28a',palette:PAL,arrive:[WX,42],
      note:'Drive the loop through the spires · the lookout is on the hill at the top.',
      terrain:{sandAt:(x,z)=>(x<WX+6&&z>20)||(x<-20&&z>30)?.3:1},
      hAt:(lx,lz)=>{if(flatP(lx,lz))return 2.1;let h=2.08+.28*Math.sin(lx*.11)*Math.cos(lz*.09)+.2*Math.sin(lx*.05+lz*.07);h+=2.4*Math.exp(-((lx-LKH[0])**2+(lz-LKH[1])**2)/70);return h;},
      paths:[{pts:[[2,-34],[LKH[0],LKH[1]+2]],w:1.4,kind:'gravel'},{pts:[[-6,34],[-6,30.6]],w:1.6}],
      keepOut:(x,z)=>flatP(x,z)||segD(x,z,THRU)<4.5||segD(x,z,ACC)<4||segD(x,z,LOOP)<3.6||(x>-22&&x<2&&z>22&&z<40),
      trees:[...[[-46,40],[-44,10],[-30,46],[-46,-20],[-30,-44],[44,44],[46,-30],[40,30]].map(([x,z],i)=>({k:i%3?'saltbush':'teatree',x,z,s:.8}))],
      fol:{tuft:.2,flower:.12,bush:.12,tree:0},life:{kangaroo:4,flock:2,butterfly:1},
      build:(R,C)=>{
        roadNet(R,C,[{pts:THRU,type:'country'},{pts:ACC,type:'street'},{pts:LOOP,type:'gravel'}],[['campervan',0,.3,1],['suv',0,.7,-1,'#e8e4dc'],['hatch',2,.4,1,'#d86a3a']]);
        fuelStop(R,C,FUEL);restArea(R,C,PREST);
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
        let n=0;for(let tries=0;n<NP&&tries<NP*8;tries++){const x=-46+r()*92,z=-46+r()*92;if(x<WX+6||flatP(x,z)||(x>-38&&x<-14&&z>-30&&z<22)||(x>-24&&x<4&&z>20)||segD(x,z,LOOP)<3.2||segD(x,z,ACC)<3.5||Math.hypot(x-LKH[0],z-LKH[1])<6||NAMED.some(p=>Math.hypot(x-p[0],z-p[1])<3))continue;
          if(PIL.some(p=>Math.hypot(x-p[0],z-p[1])<1.4))continue;const h=.6+Math.pow(r(),1.6)*2.6,w=.55+r()*.7;put(x,z,h,w,n,['#ead6a2','#e2c890','#f0dcae','#d8bc84','#e8cf98'][(r()*5)|0]);n++;}
        NAMED.forEach(([x,z,nm,h,w],i)=>{put(x,z,h,w,n+i,'#f2e0b0');});IM.count=n+NAMED.length;IM.instanceMatrix.needsUpdate=true;if(IM.instanceColor)IM.instanceColor.needsUpdate=true;IM.__pxSkip=1;R.add(IM);C.GRID=GRID;
        /* little name boards by the five named spires */
        NAMED.forEach(([x,z,nm])=>C.prop('sign',x+1.6,z+1.4,{text:[nm],rot:0}));},
      targets:(TT,C)=>{const X=x=>C.CX+x,s=ST();
        TT.push({x:X(RANGER[0]),z:RANGER[1]+1,r:1.6,label:'🧢 Talk to Ranger Wren',act:()=>{if(!s.wren){s.wren=1;save();say([{who:'Ranger Wren',text:'Welcome to the Pinnacles! Thousands of limestone spires, some taller than a car, standing in the yellow sand.'},
          {who:'Ranger Wren',text:'Drive the loop slowly, it’s one way. Five spires have names: find the Tower, the Camel, the Twins, the Mushroom and the Thumb and snap a photo of each.'},{who:'Ranger Wren',text:'And come back after dark. Out here there’s no town light at all. The stars are unreal.'}]);return;}
          say([{who:'Ranger Wren',text:['Stay on the track with the car, mate. The sand is softer than it looks.','The spires formed from old seashells, long, long ago. Sand blew away and left them standing.','Kangaroos love the shade of the big spires at midday.'][RD()%3]}]);}});
        stopTargets(TT,C,FUEL,'fuel');stopTargets(TT,C,PREST,'rest');
        TT.push({x:X(DC[0]+3),z:DC[1]+3.8,r:1.6,label:'☕ Discovery Centre café',act:()=>menu('🏜️ Desert Discovery Centre','Café and gift shop',[['🥪 Salad roll',5,16],['🧁 Quandong muffin',4,12],['☕ Cappuccino',4,10],['🧃 Cold mango juice',3,9]])});
        const ph=s.pinph||(s.pinph={});NAMED.forEach(([x,z,nm])=>TT.push({x:X(x),z:z+2,r:1.8,label:(ph[nm]?'✅ ':'📷 ')+'Photo · '+nm,act:()=>{if(ph[nm]){toast('📷 '+nm+' is already in your photos',1.8);return;}ph[nm]=1;if(RT.qStep&&RT.qStep()===3)setTimeout(()=>RT.qAdv([{who:'Kip',text:'Got it: '+nm+'! Dusty will love this one.'}]),900);const n=NAMED.filter(p=>ph[p[2]]).length;toast('📷 '+nm+' · '+n+'/5 named spires',2.4);
          if(n===5&&!ph.__done){ph.__done=1;setTimeout(()=>give(T0(()=>rw(40),40),'All five named spires'),1200);}save();}}));
        TT.push({x:X(LKH[0]),z:LKH[1]+1,r:1.8,label:NT()>.5?'✨ Stargaze from the lookout':'🌄 Desert lookout',act:()=>{if(NT()>.5){daily('stars',1,'Kip has already counted a million stars tonight.',()=>say(['No town lights, no moon. The Milky Way pours across the sky over the spires like spilt sugar.','A shooting star! Kip makes a wish for the café.'],()=>give(T0(()=>rw(20),20),'Stargazing at the Pinnacles')))();}
          else say(['From the hill the spires go on and on to the edge of the sky, yellow and cream in the heat. Come back after dark for the stars.']);}});}});
    /* the spires block walking and driving (a grid of circles) */
    {const K=C.K,w0=K.walk;K.walk=(x,z)=>{if(C.GRID){const lx=x-C.CX,lz=z-C.CZ,L=C.GRID[Math.floor(lx/3)+','+Math.floor(lz/3)];if(L)for(const p of L)if(Math.hypot(lx-p[0],lz-p[1])<p[2])return false;}return w0(x,z);};}
    RT.maps.pin2={named:NAMED[0],C,roads:[{pts:THRU,w:4.4},{pts:ACC,w:3.6},{pts:LOOP,w:3.4},{pts:[[-35,-13.5],[-18,-13.5]],w:15},{pts:[[-35,9],[-22,9]],w:10}],sand:true};
    reg({id:'pin2',zone:'pin2',name:{en:'The Pinnacles',th:'เดอะพินนาเคิลส์'}});
    EDGES.link('lan2','n','pin2','s',{pa:[6780+8+1.5*Math.sin(-45*.03),-45],pb:[6900+WX,45],la:'The Pinnacles',lb:'Lancelin'});
    EDGES.link('pin2','n','cer2','s',{pa:[6900+WX,-45],pb:[6540+26,45],la:'Cervantes',lb:'The Pinnacles'});}

  /* ======================= Kip's car ======================= */
  const CAR={on:false,g:null,root:null,x:0,z:0,h:Math.PI/2,kind:'pipmini'};RT.car=CAR;
  const gY=(x,z)=>T0(()=>groundY(x,z),0);
  function build(){if(CAR.g)return true;try{const VG=new THREE.Group();VG.name='kipCar';scene.add(VG);CAR.root=VG;
      CAR.VE=VehicleEngine.create({scene:VG,heightAt:gY,gammaOut:true,seed:9});const k=ST().car||CAR.kind,hc=(HIRE.find(h=>h[0]===k)||[])[2];const v=CAR.VE.add(k,0,0,{color:hc||'#d8443a',plate:'KIP·01',roof:k==='pipmini'?'surf':null});CAR.v=v;CAR.g=v.g;VG.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});return true;}catch(e){console.warn('roadtrip car',e);return false;}}
  function sit(){if(!CAR.g)return;CAR.g.position.set(CAR.x,gY(CAR.x,CAR.z),CAR.z);CAR.g.rotation.y=CAR.h;}
  const onRoad=(x,z)=>{const M=RT.maps[zoneOf(x)];if(!M)return false;const lx=x-M.C.CX,lz=z-M.C.CZ;return M.roads.some(r=>segD(lx,lz,r.pts)<r.w/2+.4);};
  const fourWD=()=>{const g=garCar();return g?/fourwd|camperute|utetrailer/.test(g):/rangerlux|ute|suv/.test(ST().car||CAR.kind);};/* a Garage 4WD counts too */
  RT.speed=(x,z)=>onRoad(x,z)?1:fourWD()?1:.8;/* x bike speed: 1.5 on a road, .8 on sand (Paul, 14 Dec 2026: 'รถเช่าวิ่ง 1.5 เท่าบนถนน 0.8 บนทราย'); the Garage car uses the same factors here (part 188-garage) */
  function kipShow(v){try{player.mesh.visible=v;}catch(e){}try{player.blob.visible=v;}catch(e){}}
  /* the car Kip drives: the one picked in the Garage ('Drive this one', owned) wins; else the free hire car chosen here (S.rt.car) */
  const garCar=()=>{try{const G=window.__GARAGE;if(!G||!G.driveOn)return null;const c=S.garage&&S.garage.car;return c&&G.ownsCarAny&&G.ownsCarAny(c)?c:null;}catch(e){return null;}};RT.garCar=garCar;
  const HIRE=[['pipmini','Pip Mini · red with a surfboard','#d8443a'],['hatch','Little hatch · sky blue','#5aa0c8'],['ute','Farm ute · 4WD on sand','#e8e4dc'],['rangerlux','Ranger Lux · 4WD wagon','#3a4048'],['campervan','Hire campervan','#f2ead6']];
  function setCar(k){ST().car=k;save();const was=CAR.on;if(CAR.root){scene.remove(CAR.root);}CAR.g=null;CAR.root=null;if(build()){CAR.root.visible=RT.ids.includes(zoneOf(player.x));sit();}if(was)kipShow(false);toast('🚗 '+(HIRE.find(h=>h[0]===k)||[0,k])[1],2.2);}
  RT.pickCar=()=>{const g=garCar();openTravel('🚗 Choose your car',g?'Your own car from the Garage is picked: change it there (Vehicles → Drive this one).':'Hire cars are free for road trips · your own cars come from the Garage',
    HIRE.map((h,i)=>({id:'rtc'+i,name:h[1],note:(ST().car||CAR.kind)===h[0]?'✓ driving this one':'free',lock:null,fare:0,btn:'Take it',ride:()=>setCar(h[0])})),'Pick one');};
  function mount(){if(garCar()){CAR.on=false;if(CAR.root)CAR.root.visible=false;player.bike=true;RT.gride=1;return;}if(!build())return;CAR.on=true;player.carry=null;player.x=CAR.x;player.z=CAR.z;kipShow(false);try{if(CAR.zm0==null){CAR.zm0=zm;zm=Math.max(zm,1.3);}}catch(e){}}
  function park(quiet){CAR.on=false;player.bike=false;kipShow(true);try{if(CAR.zm0!=null){zm=CAR.zm0;CAR.zm0=null;}}catch(e){}
    if(quiet)return;const sx=-Math.sin(CAR.h),sz=-Math.cos(CAR.h);let p=[CAR.x+sx*1.4,CAR.z+sz*1.4];try{p=freeNear(p[0],p[1]);}catch(e){}player.x=p[0];player.z=p[1];toast('🅿️ Parked',1.4);}
  RT.mount=mount;RT.park=park;
  /* driving: the normal movement at bike speed, then stretched by the road/sand factor; the car turns the way it goes */
  const _up=updatePlayer;updatePlayer=function(dt){if(!CAR.on)return _up.apply(this,arguments);const px=player.x,pz=player.z;player.bike=true;player.veh=true;const r=_up.apply(this,arguments);player.veh=false;
    try{player.bikeMesh.visible=false;}catch(e){}kipShow(false);let dx=player.x-px,dz=player.z-pz;const d=Math.hypot(dx,dz);
    if(d>1e-4){const M=RT.speed(px,pz);const tx=px+dx*M,tz=pz+dz*M;if(M<=1||!blocked(tx,tz)){player.x=tx;player.z=tz;}dx=player.x-px;dz=player.z-pz;
      const t=Math.atan2(-dz,dx);let a=t-CAR.h;a=Math.atan2(Math.sin(a),Math.cos(a));CAR.h+=a*Math.min(1,(dt||.016)*7);}
    CAR.x=player.x;CAR.z=player.z;sit();return r;};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{const z=zoneOf(player.x);if(!RT.ids.includes(z))return T;
      if(CAR.on){const keep=T.filter(t=>t.edge);return keep.concat([{x:player.x,z:player.z,r:3,label:'🅿️ Park the car',act:()=>park()}]);}
      if(CAR.g&&CAR.root.visible){T.push({x:CAR.x,z:CAR.z,r:2.2,label:'🚗 Drive Kip’s car',act:mount});T.push({x:CAR.x+.01,z:CAR.z+.01,r:2.2,label:'🔁 Change car',act:RT.pickCar});}}catch(e){console.warn('roadtrip targets',e);}return T;};
  /* zone changes: into a road map from outside = in the car; road map to road map = the car comes along; out of the road maps = parked at the station */
  let lastZ=null;
  setInterval(()=>{try{const z=zoneOf(player.x);if(CAR.on){CAR.x=player.x;CAR.z=player.z;}
      if(!transit&&RT.ids.includes(z))RT.gride=!!(player.bike&&garCar());
      if(z!==lastZ){const was=lastZ;lastZ=z;const inR=RT.ids.includes(z);if(inR&&was&&RT.ids.includes(was)&&RT.gride&&garCar()){player.bike=true;if(CAR.root)CAR.root.visible=false;return;}if(inR&&garCar()&&!(was&&RT.ids.includes(was))){mount();if(CAR.root)CAR.root.visible=false;return;}
        if(!inR){if(CAR.on)park(true);if(CAR.root)CAR.root.visible=false;}
        else if(build()){CAR.root.visible=true;CAR.h=player.z>0?Math.PI/2:-Math.PI/2;
          if(was&&RT.ids.includes(was)&&!CAR.on){const p=T0(()=>freeNear(player.x+2,player.z),[player.x+2,player.z]);CAR.x=p[0];CAR.z=p[1];}else{CAR.x=player.x;CAR.z=player.z;if(!CAR.on){mount();if(!ST().drove){ST().drove=1;save();setTimeout(()=>toast('🚗 Kip’s car · drive with the walk stick · Park to get out',3.4),900);}}}sit();}}
      /* the road gates catch the car a little wider than a walker (it moves fast) */
      if((CAR.on||(player.bike&&garCar()))&&!transit&&!overlay&&RT.ids.includes(z))EDGES.gates.forEach(g=>{if(g.k!==z||!g.at||g.armed===false)return;if(Math.hypot(player.x-g.at[0],player.z-g.at[1])<2.6)EDGES.go(g);});}catch(e){}},120);
  /* pick the hire car before setting off: a tap point beside the Coast Road gate on Fremantle Station's forecourt */
  {const _b2=buildTargets;buildTargets=function(){const T=_b2.apply(this,arguments);try{if(zoneOf(player.x)==='r2fre')T.push({x:2125+8.6,z:3.2,r:1.6,label:'🚗 Road trip north · choose your car',act:RT.pickCar});}catch(e){}return T;};}
  /* ======================= the opening quest: 'Road Trip North' (Dusty at Fremantle Station) =======================
     Dusty the car-hire koala stands on Fremantle Station's forecourt by the Coast Road gate. After Island life (S.story.howto>=1) he offers
     the quest. Each step opens the next map: talk -> rcoast; stop at the Coastline Roadhouse -> lan2; ride the big dune -> pin2; photograph a
     named spire -> done (120 coins). The three maps are quest-gated (EDGES.gated), the way back is always open; GM accounts walk everywhere. */
  const QID='rt_north',QSTEP=()=>(S.sq&&S.sq[QID])||0,ORDER=['r2fre','rcoast','lan2','pin2'];
  ['rcoast','lan2','pin2'].forEach(id=>{EDGES.gated[id]=1;});
  const RQ={id:QID,zone:'rcoast',mood:'heart',title:'Road Trip North',giver:'Dusty',coins:120,
    desc:'Dusty runs the car hire at Fremantle Station. He has a little red car with a surfboard on the roof and a road trip up the coast he thinks Kip should take.',
    steps:[{l:'Talk to Dusty at Fremantle Station',zone:'r2fre'},{l:'Stop at the Coastline Roadhouse on the Coast Road',zone:'rcoast'},{l:'Ride the big white dune at Lancelin',zone:'lan2'},{l:'Photograph one of the named spires at the Pinnacles',zone:'pin2'}],
    outro:'The coast road is yours now: Coast Road, Lancelin and the Pinnacles, and the road on north to Cervantes.'};
  RQ.steps.forEach(st=>{st.chk=()=>false;});try{SIDEQ.push(RQ);}catch(e){}
  const qOpen=()=>T0(()=>(S.story&&S.story.howto>=1),false);
  const qAdv=(lines,opens,cb)=>{S.sq=S.sq||{};const i=QSTEP()+1;S.sq[QID]=i;const L=(lines||[]).slice();if(opens){EDGES.open(opens);L.push({who:'🔓 New road open',text:{rcoast:'The Coast Road north is open. Walk onto the arrow at the right end of the station forecourt.',lan2:'The road on to Lancelin is open. Drive north off the top of the Coast Road.',pin2:'The road to the Pinnacles is open. Drive north out of Lancelin.'}[opens]});}
    if(i>=RQ.steps.length){const p=T0(()=>rw(RQ.coins),RQ.coins);S.coins+=p;L.push({who:'💛 Side quest complete',text:RQ.title+' · +'+p+' coins. '+RQ.outro});if(S.track==='sq_'+QID)S.track=null;}save();say(L,cb);};
  RT.qStep=QSTEP;RT.qAdv=qAdv;
  const DUSTY=[2125+9.6,3.0];let dC=null;
  setInterval(()=>{try{const here=zoneOf(player.x)==='r2fre'&&TRIPS.r2fre&&TRIPS.r2fre.built&&!VISIT;
    if(here&&!dC&&typeof ANIME_CHARS!=='undefined'){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.bob));Object.assign(sp,{name:'Dusty',fur:'#9a9c9e',fur2:'#d6d6d2',hat:{k:'cap',c:'#d8443a',b:'#f4f0e6'},prop:null});
      sp.cloth=Object.assign({},sp.cloth||{},{shirt:'#d8443a',pat:'plain',trim:'#f4f0e6',pants:'#2a3a5a',boots:'#3a2a20',shorts:true});dC=ANIME_CHARS.create(sp,{gammaOut:true});dC.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh)o.castShadow=true;});
      dC.root.scale.setScalar(1.45*.95/(sp.h||1.6));dC.root.position.set(DUSTY[0],groundY(DUSTY[0],DUSTY[1]),DUSTY[1]);scene.add(dC.root);}
    else if(!here&&dC){scene.remove(dC.root);dC=null;}
    if(dC){const a=Math.atan2(player.x-DUSTY[0],player.z-DUSTY[1]);dC.root.rotation.y=a;dC.update(.05,0);}
    /* step 1: arriving at the roadhouse */
    if(QSTEP()===1&&zoneOf(player.x)==='rcoast'&&!transit&&!dlgOpen()){const M=RT.maps.rcoast;if(M&&M.rh&&Math.hypot(player.x-M.C.CX-M.rh[0],player.z-M.rh[1])<6)qAdv([{who:'Kip',text:'The Coastline Roadhouse! A pie, a full tank and a cold iced coffee. Proper road trip stuff.'},{who:'Roadhouse cook',text:'Heading north, love? Lancelin’s just up the road. Have a go on the big dune if you’ve never done it, it’s a hoot.'}],'lan2');}}catch(e){}},50);
  function dusty(){const st=QSTEP();
    if(st===0){if(!qOpen()){say([{who:'Dusty',text:'G’day! Dusty, Coast Road Car Hire. Get that café of yours running on its own first, mate, then come see me about a road trip.'}]);return;}
      qAdv([{who:'Dusty',text:'G’day, Kip! Dusty, Coast Road Car Hire. You look like a quokka who needs a road trip.'},{who:'Dusty',text:'I’ve got a little red car with a surfboard on the roof. Free for you. Drive her north: roadhouse first, then Lancelin, then the Pinnacles.'},
        {who:'Dusty',text:'Want a different car? Tap “Choose your car” here or by the car any time. Got your own in the Garage? Pick “Drive this one” and you’ll take that instead.'}],'rcoast');return;}
    if(st<RQ.steps.length){say([{who:'Dusty',text:['','The road starts at the arrow on the right of the forecourt. Stop at the Coastline Roadhouse on the way, best pies on the coast.','Lancelin’s next. Hire a sandboard and ride the big white dune.','Last stop, the Pinnacles. Snap a photo of one of the named spires for me!'][st]}]);return;}
    say([{who:'Dusty',text:['Back in one piece! The car’s yours whenever you want her.','Fancy another run up the coast? The road’s always open.','Cervantes is just past the Pinnacles if you’re hungry for crayfish.'][RD()%3]}]);}
  {const _b3=buildTargets;buildTargets=function(){const T=_b3.apply(this,arguments);try{if(zoneOf(player.x)==='r2fre'){const st=QSTEP();T.push({x:DUSTY[0],z:DUSTY[1]+1.1,r:1.6,label:(st===0&&qOpen()?'❗ ':'💬 ')+'Talk to Dusty · car hire',act:dusty});}}catch(e){}return T;};}
  /* quest arrows: through the road gates towards the step's map */
  {const _tg=sqTarget;sqTarget=function(id){if(id!==QID)return _tg.apply(this,arguments);const st=RQ.steps[QSTEP()];if(!st)return null;const z=zoneOf(player.x);
    if(z===st.zone){let P=null;try{if(st.zone==='r2fre')P=DUSTY;else if(st.zone==='rcoast'){const M=RT.maps.rcoast;P=[M.C.CX+M.rh[0],M.rh[1]];}else if(st.zone==='lan2'){const M=RT.maps.lan2;P=[M.C.CX+M.sbt[0],M.sbt[1]];}else{const M=RT.maps.pin2;P=[M.C.CX+M.named[0],M.named[1]+2];}}catch(e){}return P?{x:P[0],z:P[1],label:st.l}:null;}
    const a=ORDER.indexOf(z),b=ORDER.indexOf(st.zone);if(a<0)return null;const nx=ORDER[a+(b>a?1:-1)];const g=EDGES.gates.find(g=>g.k===z&&g.to===nx);const at=g&&(g.at||EDGES.place(g));return at?{x:at[0],z:at[1],label:'Drive to '+(TOWN_NAME[nx]||nx)}:null;};}
  {const _sq=sqQuests;sqQuests=function(){return _sq().map(r=>{if(r.id==='sq_'+QID)r.giver='Dusty · Fremantle Station';return r;});};}
  /* locked gates say who to see */
  const LM={rcoast:()=>'🔒 The Coast Road is closed for now. Talk to Dusty at the car hire on the station forecourt.',lan2:()=>'🔒 The road to Lancelin opens on Dusty’s road trip: stop at the Coastline Roadhouse first.',pin2:()=>'🔒 The road to the Pinnacles opens on Dusty’s road trip: ride the big dune at Lancelin first.'};
  Object.keys(LM).forEach(id=>{try{Object.defineProperty(EDGES.lockMsg,id,{get:LM[id],enumerable:true,configurable:true});}catch(e){}});
  /* ======================= 'First Road Trip' (Paul, 14 Dec 2026: 'พอซื้อรถแล้วจะได้รับ side quest ให้ลอง roadtrip ไป cervantes') =======================
     The first time Kip owns a car (any Garage car, coins or gems), Dusty rings: take it up the coast to Cervantes. The quest opens the whole
     road (rcoast, lan2, pin2), picks the new car to drive if none is picked yet, and finishes when Kip drives out of the Pinnacles into Cervantes. */
  const CID='rt_cer',CSTEP=()=>(S.sq&&S.sq[CID])||0,CORDER=['r2fre','rcoast','lan2','pin2','cer2'];
  const CQ={id:CID,zone:'rcoast',mood:'heart',title:'First Road Trip',giver:'Dusty',coins:150,
    desc:'Kip has his own car now. Dusty reckons a new car needs a proper first road trip: Fremantle Station, up the Coast Road, through Lancelin and the Pinnacles, all the way to Cervantes.',
    steps:[{l:'Answer Dusty’s call',zone:'r2fre'},{l:'Drive onto the Coast Road from Fremantle Station',zone:'r2fre'},{l:'Drive north to the Pinnacles',zone:'pin2'},{l:'Drive on into Cervantes',zone:'cer2'}],
    outro:'Kip’s first road trip in his own car: coast, dunes, desert and crayfish. Nok says the car can park outside her kitchen any time.'};
  CQ.steps.forEach(st=>{st.chk=()=>false;});try{SIDEQ.push(CQ);}catch(e){}
  const ownedCar=()=>{try{const G=window.__GARAGE;return(G.data.CARSL||[]).map(c=>c.id).find(id=>G.ownsCarAny(id))||null;}catch(e){return null;}};
  const cAdv=(lines,cb)=>{S.sq=S.sq||{};const i=CSTEP()+1;S.sq[CID]=i;const L=(lines||[]).slice();
    if(i>=CQ.steps.length){const p=rw(CQ.coins);S.coins+=p;L.push({who:'💛 Side quest complete',text:CQ.title+' · +'+p+' coins. '+CQ.outro});if(S.track==='sq_'+CID)S.track=null;}save();say(L,cb);};
  RT.cStep=CSTEP;RT.cAdv=cAdv;RT.ownedCar=ownedCar;
  let inCar=false,lastZc=null;
  setInterval(()=>{try{if(!running||transit)return;const z=zoneOf(player.x);
    if(RT.ids.includes(z))inCar=!!(CAR.on||(player.bike&&garCar()));
    if(CSTEP()===0&&!overlay&&!dlgOpen()&&!VISIT){const id=ownedCar();if(id){S.rt=S.rt||{};
      ['rcoast','lan2','pin2'].forEach(k=>EDGES.open(k));try{if(!(S.garage&&S.garage.car)){S.garage=S.garage||{};S.garage.car=id;}}catch(e){}
      cAdv([{who:'📞 Dusty',text:'Kip! Dusty here, Coast Road Car Hire. Word is you’ve got your own wheels now. Congratulations, mate!'},
        {who:'📞 Dusty',text:'A new car needs a proper first road trip. Come to Fremantle Station, take the Coast Road north, through Lancelin and the Pinnacles, all the way to Cervantes. Nok will feed you when you get there.'},
        {who:'🔓 New road open',text:'The Coast Road, Lancelin and the Pinnacles are open. Your car is picked in the Garage (Drive this one); ride with V or the Ride button once you’re off Rottnest.'}]);return;}}
    if(z!==lastZc){const was=lastZc;lastZc=z;const st=CSTEP();
      if(st===1&&z==='rcoast'&&was==='r2fre')cAdv([{who:'Kip',text:'Open road, sea on the left, my own car. This is the life!'}]);
      else if(st===2&&z==='pin2'&&inCar)cAdv([{who:'Kip',text:'The Pinnacles! Thousands of stone spires in the yellow sand. Cervantes is just up the road.'}]);
      else if(st===3&&z==='cer2'&&was==='pin2'&&inCar)cAdv([{who:'Nok',text:'Kip! You drove all the way? In your own car? Sit down, sit down, I’m making you a crayfish curry.'}]);}}catch(e){}},300);
  {const _tg=sqTarget;sqTarget=function(id){if(id!==CID)return _tg.apply(this,arguments);const st=CQ.steps[CSTEP()];if(!st||CSTEP()===0)return null;const z=zoneOf(player.x);
    const goal=CSTEP()===1?'rcoast':st.zone,a=CORDER.indexOf(z),b=CORDER.indexOf(goal);if(a<0||a===b)return null;const nx=CORDER[a+(b>a?1:-1)];
    const g=EDGES.gates.find(g=>g.k===z&&g.to===nx);const at=g&&(g.at||EDGES.place(g));return at?{x:at[0],z:at[1],label:'Drive to '+(TOWN_NAME[nx]||nx)}:null;};}
  {const _sq=sqQuests;sqQuests=function(){return _sq().map(r=>{if(r.id==='sq_'+CID)r.giver='Dusty · on the phone';return r;});};}
  /* ======================= cars don't drive through each other (Paul, 14 Dec 2026: 'ทำระบบชน ไม่ให้รถวิ่งทับ') =======================
     Traffic stops for Kip and his car (EDGEMAP sets the Vehicle Engine's blockers, part 188-edges); here Kip's car, Kip on foot and the
     Garage car cannot move into any vehicle on a road map (each vehicle is a box L x 2 turned with it). */
  const vehHit=(x,z,rad)=>{const M=RT.maps[zoneOf(x)];if(!M||!M.C.V||!M.C.V.all)return false;const lx=x-M.C.CX,lz=z-M.C.CZ;
    for(const v of M.C.V.all){if(!v||v.cat==='water'||!v.g||!v.g.visible)continue;const ry=v.g.rotation.y,dx=lx-v.g.position.x,dz=lz-v.g.position.z;
      const a=dx*Math.cos(ry)-dz*Math.sin(ry),b=dx*Math.sin(ry)+dz*Math.cos(ry);if(Math.abs(a)<(v.L||4)/2+rad&&Math.abs(b)<1+rad)return v;}return false;};
  RT.vehHit=vehHit;let bonkT=0;
  {const _up2=updatePlayer;updatePlayer=function(dt){const px=player.x,pz=player.z;const r=_up2.apply(this,arguments);
    try{if((player.x!==px||player.z!==pz)&&RT.ids.includes(zoneOf(player.x))){const rad=(CAR.on||player.bike)?.95:.3;
      if(vehHit(player.x,player.z,rad)&&!vehHit(px,pz,rad)){player.x=px;player.z=pz;if(CAR.on){CAR.x=px;CAR.z=pz;sit();}
        const n=performance.now();if((CAR.on||player.bike)&&n-bonkT>4000){bonkT=n;toast('🚗 Careful, car ahead!',1.4);}}}}catch(e){}return r;};}
  /* the Look Lab drop: Kip in his car at the start of the Coast Road */
  if(/[?&#]roadtrip\b/.test(Q)&&!EDGES.drop)(function drop(){try{if(running&&!overlay&&!dlgOpen()&&!transit&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){RT.went=1;const a=TRIPS.rcoast?TRIPS.rcoast.K.arrive:null;
      if(a){EDGES.hop(a[0],a[1],'🚗 Coast Road · drive north','rcoast');return;}}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('roadtrip',e);}})();
