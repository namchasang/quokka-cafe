// ---------- Fremantle edge maps: opening quests + South Beach (Paul, 13 Dec 2026: 'ทำเควสเปิดแผนที่จาก NPC ใน Fremantle และทำแผนที่ South Beach (ทิศใต้)') ----------
// Look Lab with the other edge maps (?edges; ?edges&edgelock keeps the quest locks on so the opening quests can be played; ?edge=fsouth drops Kip there).
// Fremantle needs the Perth Pass, so every map here is Perth Pass tier. Each edge map round Fremantle waits for a quest from a Fremantle shopkeeper:
//   fharb  Boat Harbour   Sal (Salty Gull)        'Sal’s Fish Order'          give the order to Auctioneer Marge
//   fmkt   Market hall    Rosa (Freo Markets)     'Rosa’s Flower Crate'       carry the crate to the FLOWERS stall
//   fleigh Leighton Beach Skipper Lou             'Skipper Lou’s Old Board'   take her board back to the SURF CLUB
//   fmole  Harbour Moles  the wheel operator      'The Little Red Lighthouse' photograph the lighthouse at the end of the mole
//   fsouth South Beach    Pippo (Cappuccino Strip)'Pippo’s Sunday Flask'      bring the flask to Lifeguard Kai
// Talking to the giver opens the way (EDGES.open). Side quests in SIDEQ, zone 'freo', moved on only by this part (chk false, own sqTarget).
// South Beach (fsouth, x 6030, south of Fremantle; gate on the south-east street at 331,26): beach facing west, Norfolk pines along the promenade,
// SOUTH BEACH KIOSK (gelato), lifeguard tower with Kai, swim between the flags (2 a real day), sandcastle (1 a real day, stays up all day),
// playground, picnic shelters, dog beach at the south end, sunset bench. Going live = add the ids to EDGES_LIVE_IDS (part 188-edges) after Paul's OK.
if(typeof EDGES!=='undefined'&&EDGES.on)(()=>{try{
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const pay=(n,why)=>{S.coins=(S.coins||0)+n;try{save();}catch(e){}toast('+'+n+' coins · '+why,2.6);};
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const reg=(m)=>{if(EDGES.off[m.id])return;try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'perth_pass',status:(EDGES.live||EDGES.liveIds.includes(m.id))?'live':'lab',lab:'?edge='+m.id,soon:m.name.en+' opens soon',unlock:'quest',gates:[]},m));}catch(e){}};
  const COAST={g0:'#7a8a4a',g1:'#86925a',g2:'#929a62',g3:'#9aa26a',g4:'#a6aa72',dry:'#c8b888',sandW:'#efe6d2',sand:'#f4ecda',sandB:'#e6dcc6',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c0b49a',rock:'#a8a090'};
  const FS=()=>{S.fs=S.fs||{};return S.fs;};

  /* ======================= Fremantle · South Beach (south) ======================= */
  const SB={};
  {const shore=lz=>-16+2.5*Math.sin(lz*.07);/* sea to the west (-x), the reserve to the east */
    const TOWER=[-10,3],KAI=[-7.6,6.4],KIOSK={x:12,z:-14},GINA=[9.2,-10.6],CASTLE=[-11.5,-9],FLAGS=[[-13.5,-6],[-13.5,12]],BENCH=[-4.5,30];
    const C=EDGEMAP.make({id:'fsouth',cx:6030,half:50,title:'Fremantle · South Beach',eb:'A calm swimming beach under Norfolk pines',bg:'#f4ecda',palette:COAST,sea:true,WL:-1.4,run:.25,arrive:[-2,-38],
      note:'Swim between the flags, kiosk on the promenade · walk back north to Fremantle.',
      terrain:{sandAt:(x,z)=>{const d=x-shore(z);return d<9?1:Math.max(0,1-(d-9)/2.5);}},
      hAt:(lx,lz)=>{const d=lx-shore(lz);if(d<0)return Math.max(-2.8,d*.12);if(d<9)return .08+d*.03;if(d<12)return .35+(d-9)*.56;return 2.02+.12*Math.sin(lz*.13+lx*.09);},
      paths:[{pts:[[-2,-46],[-2,46]],w:2.2,kind:'gravel'},{pts:[[-2,-14],[12,-14]],w:1.8},{pts:[[-2,-2],[-8,-2]],w:1.6},{pts:[[-2,20],[-8,20]],w:1.6},{pts:[[-2,8],[30,8]],w:1.6},{pts:[[34,-46],[34,46]],w:3.4,kind:'gravel'}],
      keepOut:(x,z)=>Math.abs(x+2)<2.6||Math.abs(x-34)<3||(x>6&&x<18&&z>-19&&z<-8)||(x>18&&x<30&&z>-8&&z<4)||x<-4,
      trees:[...[-40,-31,-22,-13,-4,5,14,23,32,41].flatMap((z,i)=>[{k:'norfolk',x:4.5,z,s:.9+(i%3)*.1},{k:'norfolk',x:29.5,z:z+4,s:.85+(i%2)*.12}]).filter(t=>!(t.x>4&&t.z>-20&&t.z<-8)&&!(t.x>20&&t.z>-9&&t.z<5)),/* promenade row and a row by the road; clear of the kiosk front and the playground */
        ...[[40,-30],[44,-10],[42,14],[45,34],[28,40],[16,30]].map(([x,z],i)=>({k:i%2?'pep':'gum',x,z,s:.8}))],
      fol:{tuft:.35,flower:.15,bush:.1,tree:0},life:{gull:9,swimmer:4,sunbather:6,dogfetch:2,picnic:2,walker:4,jogger:2,sandcastle:1,dolphin:1},
      build:(R,C)=>{const on=(g,x,z)=>{g.position.set(x,C.gH(x,z),z);R.add(g);return g;};
        /* lifeguard tower on the sand: stilts, red cabin, yellow roof, stairs */
        {const g=on(new THREE.Group(),TOWER[0],TOWER[1]);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>C.bx(g,.16,2.3,.16,'#e8e2d4',a,1.15,b));C.bx(g,2.6,.18,2.6,'#c8a070',0,2.3,0);
          C.bx(g,2.1,1.4,2.1,'#d8343a',0,3.1,0);C.bx(g,2.6,.14,2.6,'#f2c230',0,3.9,0);C.bx(g,1.4,.5,.05,'#bfe4f2',0,3.2,1.06);
          const st=C.bx(g,.9,.1,2.8,'#c8a070',1.6,1.1,1.3);st.rotation.x=-.75;C.solid(TOWER[0]-1.3,TOWER[1]-1.3,TOWER[0]+1.3,TOWER[1]+1.3);
          const fl=C.tex(64,32,(x)=>{x.fillStyle='#d8343a';x.fillRect(0,0,64,16);x.fillStyle='#f2c230';x.fillRect(0,16,64,16);});const f=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshLambertMaterial({map:fl,side:THREE.DoubleSide}));f.position.set(-.8,5,0);g.add(f);C.cy(g,.04,1.5,'#888',-1.3,4.6,0);}
        /* swim flags: red over yellow, swim between them */
        FLAGS.forEach(([x,z])=>{const g=on(new THREE.Group(),x,z);C.cy(g,.05,3,'#d8d2c4',0,1.5,0);const fl=C.tex(64,32,(c)=>{c.fillStyle='#d8343a';c.fillRect(0,0,64,16);c.fillStyle='#f2c230';c.fillRect(0,16,64,16);});
          const f=new THREE.Mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshLambertMaterial({map:fl,side:THREE.DoubleSide}));f.position.set(.45,2.65,0);g.add(f);g.userData.flag=f;SB.flags=(SB.flags||[]).concat(f);});
        C.bld({x:KIOSK.x,z:KIOSK.z,rot:0,w:7,d:5,floors:1,style:'kiosk',sign:'SOUTH BEACH KIOSK',awning:'#2fa8a0'});
        C.npc(R,'mina',{name:'Gelato Gina',cloth:{shirt:'#f6c8d8',apron:'#2fa8a0'},hat:{k:'cap',c:'#2fa8a0',b:'#1e7a74'}},GINA[0],GINA[1],-.2);
        C.npc(R,'remy',{name:'Lifeguard Kai',cloth:{shirt:'#d8343a',pants:'#f2c230',shorts:true},hat:{k:'cap',c:'#f2c230',b:'#d8343a'}},KAI[0],KAI[1],-.3);
        /* picnic shelters on the grass, the playground, showers at the beach paths, bins */
        [[12,6],[12,24]].forEach(([x,z])=>{const g=on(new THREE.Group(),x,z);[[-1.8,-1.4],[1.8,-1.4],[-1.8,1.4],[1.8,1.4]].forEach(([a,b])=>C.bx(g,.14,2.4,.14,'#6e4e2e',a,1.2,b));
          const rf=C.bx(g,4.4,.16,3.6,'#2f6a8a',0,2.5,0);rf.rotation.z=.04;C.prop('picnic',x,z);C.solid(x-1.3,z-.8,x+1.3,z+.8);});
        C.prop('playground',24,-2,{});C.solid(19,-6,29,2);
        [[-6.6,-2],[-6.6,20]].forEach(([x,z])=>C.prop('shower',x,z));[[-.2,-12],[-.2,10],[-.2,32],[30,8]].forEach(([x,z])=>C.prop('bin',x,z));
        [[-6,-26],[-6,-6],[-6,14],[BENCH[0],BENCH[1]]].forEach(([x,z])=>C.prop('bench',x,z,{rot:-Math.PI/2}));
        [[-.4,-30],[-.4,-18],[-.4,-6],[-.4,6],[-.4,18],[-.4,30],[-.4,42]].forEach(([x,z])=>C.prop('lamp',x,z));
        [[-11,-20],[-12,26]].forEach(([x,z])=>C.prop('umbrella',x,z));[[-10.4,-18.6],[-11,27.4]].forEach(([x,z])=>C.prop('towel',x,z));
        /* signs: welcome by the gate, a signpost at the kiosk path, dog beach at the south end */
        C.prop('sign',1.6,-41,{text:['SOUTH BEACH','Fremantle'],rot:.15});C.prop('arrowpost',1,-17,{arrows:['KIOSK','LIFEGUARD','PLAYGROUND']});C.prop('sign',-6,40,{text:['DOG BEACH','dogs off lead'],rot:-.2});
        /* Marine Terrace: parked cars along the road on the east side */
        try{[['hatch',37,-30],['sedan',37,-18],['ute',37,-4],['suv',37,16],['van',37,30]].forEach(([k,x,z])=>C.veh(k,x,z,{rot:0}));}catch(e){}
        /* today's sandcastle (shows once Kip has built it, until the next real day) */
        {const g=on(new THREE.Group(),CASTLE[0],CASTLE[1]);g.name='fsCastle';const sm=new THREE.MeshLambertMaterial({color:'#e2cf9e'});
          [[0,0,.7,.9],[-.8,-.6,.35,.7],[.8,-.6,.35,.7],[-.8,.6,.35,.7],[.8,.6,.35,.7]].forEach(([x,z,r,h])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(r*.85,r,h,10),sm);t.position.set(x,h/2,z);t.castShadow=true;g.add(t);
            const top=new THREE.Mesh(new THREE.ConeGeometry(r*.9,h*.5,10),sm);top.position.set(x,h+h*.25,z);g.add(top);});
          const fl=new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),new THREE.MeshLambertMaterial({color:'#d8343a',side:THREE.DoubleSide}));fl.position.set(.15,1.8,0);g.add(fl);C.cy(g,.015,.7,'#fff',0,1.6,0);SB.castle=g;g.visible=false;}},
      tick:(dt,t,C)=>{if(SB.castle)SB.castle.visible=FS().castle===RD();if(SB.flags)SB.flags.forEach((f,i)=>{f.rotation.y=Math.sin(t*2.2+i)*.25;});},
      targets:(TT,C)=>{const X=x=>C.CX+x,fs=FS();
        TT.push({x:X(KAI[0]),z:KAI[1]+1,r:1.9,label:(typeof step==='function'&&step('fq_south')===1)?'☕ Give Pippo’s flask to Lifeguard Kai':'🛟 Talk to Lifeguard Kai',act:talkKai});
        TT.push({x:X(GINA[0]),z:GINA[1]+1,r:1.8,label:'🍨 Gelato Gina · gelato 6 coins',act:()=>{if((S.coins||0)<6){toast('Not enough coins',1.6);return;}S.coins-=6;try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+20);}catch(e){}save();
          say1('Gelato Gina',['Mango and passionfruit! Eat it before the gulls do.','Salted caramel, the beach favourite. Napkin?','Lemon sorbet: the coldest thing in Fremantle today.'][RD()%3]);}});
        TT.push({x:X(-12.5),z:3,r:2,label:'🏊 Swim between the flags',act:swim});
        if(fs.castle!==RD())TT.push({x:X(CASTLE[0]+1.2),z:CASTLE[1],r:1.6,label:'🏰 Build a sandcastle',act:castle});
        TT.push({x:X(BENCH[0]+.8),z:BENCH[1],r:1.4,label:'🌅 Sit on the sunset bench',act:()=>{const tm=S.time||0;say1('Kip',tm>=1050&&tm<=1170?'The sun drops into the sea right behind Rottnest. Somewhere over there, my café lights are coming on.':'Best seat on the beach. Kai says the sunset from here is the best in Freo, around half past five.');}});}});
    function swim(){FS();const d=RD(),k=S.fs.swim&&S.fs.swim.d===d?S.fs.swim:(S.fs.swim={d,c:0});if(k.c>=2){say1('Lifeguard Kai','Two swims today already! Have a rest on the sand, mate.');return;}
      k.c++;transit=true;fadeTarget=.95;setTimeout(()=>{fadeTarget=0;transit=false;try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+15);}catch(e){}save();
        say1('Kip',['Cold, clear and calm. Like swimming in a glass of water.','A little fish swam right past my nose!','I floated on my back and counted Norfolk pines. Eleven. Maybe twelve.'][(d+k.c)%3]);pay(rw(10),'swim at South Beach');},1300);}
    function castle(){const fs=FS();if(fs.castle===RD())return;transit=true;fadeTarget=.95;setTimeout(()=>{fadeTarget=0;transit=false;fs.castle=RD();const st=1+Math.floor(Math.random()*3);fs.castleBest=Math.max(fs.castleBest||0,st);save();
      say1('Kip','Sandcastle '+'★'.repeat(st)+'☆'.repeat(3-st)+(st===3?'! Five towers and a moat. The tide will be jealous.':st===2?'. Four towers. One leans, like a real old castle.':'. It is… a heap. A proud heap.'));pay(rw(6+6*st),'sandcastle');},1500);}
    function talkKai(){if(step('fq_south')===1){adv('fq_south',[{who:'Kip',text:'Pippo sent this, still hot. One long black, no sugar.'},{who:'Lifeguard Kai',text:'Legend! Pippo never forgets a Sunday. Tell him the water’s perfect and the flags are up.'}]);return;}
      say1('Lifeguard Kai',['Swim between the red and yellow flags and I’ll keep an eye on you.','Calmest beach in Freo, this. The big surf is up at Leighton.','Dogs go to the south end, past the DOG BEACH sign. They love it down there.'][RD()%3]);}
    reg({id:'fsouth',zone:'fsouth',region:'south',parent:'freo',name:{en:'Fremantle · South Beach',th:'หาดเซาท์บีช'},engines:['islandmap','terrain','foliage','trees','life','sea','building','vehicle','props']});
    EDGES.link('freo','s','fsouth','n',{pa:[331,26],pb:[6028,-44],la:'South Beach',lb:'Fremantle'});
    SB.C=C;SB.SPOTS={kai:KAI,gina:GINA,tower:TOWER,castle:CASTLE};}
  window.__FSOUTH=SB;

  /* ======================= opening quests from Fremantle folk ======================= */
  if(typeof SIDEQ==='undefined')return;
  const IDS=['fharb','fmkt','fleigh','fmole','fsouth'].filter(id=>!EDGES.off[id]);
  IDS.forEach(id=>{EDGES.gated[id]=1;});
  const step=id=>(S.sq&&S.sq[id])||0;
  const QS={};
  function quest(q){q.zone='freo';q.mood=q.mood||'heart';q.steps.forEach(s=>{s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i>=q.steps.length){const p=rw(q.coins);S.coins+=p;L.push({who:(q.mood==='funny'?'\u{1F602} ':'\u{1F49B} ')+'Side quest complete',text:q.title+' · +'+p+' coins. '+q.outro});if(S.track==='sq_'+id)S.track=null;}
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  const npcAt=id=>{try{const n=FREO_NPCS.find(q=>q.id===id);return n?[n.x,n.z]:null;}catch(e){return null;}};
  const C_=id=>EDGES.maps[id];
  /* where each quest's map task is, in world units (the map's own centre + local spot) */
  const TASK={
    fharb:()=>{const C=C_('fharb');return C&&C.SPOTS?[C.CX+C.SPOTS.marge[0],C.SPOTS.marge[1]+.9]:null;},
    fmkt:()=>{const C=C_('fmkt');return C?[C.CX,-6.2]:null;},
    fleigh:()=>{const C=C_('fleigh');return C?[C.CX+26.5,9.2]:null;},
    fmole:()=>{const C=C_('fmole');return C?[C.CX-37.2,1.4]:null;},
    fsouth:()=>{const C=C_('fsouth');return C?[C.CX+SB.SPOTS.kai[0],SB.SPOTS.kai[1]+1]:null;}};
  const DEF=[
    {id:'fq_harb',map:'fharb',giver:'Sal',npc:'chicco',coins:70,mood:'funny',title:'Sal’s Fish Order',req:()=>((S.sq&&S.sq.chiccos)||0)>=2,/* after Sal's Fish Emergency (part 062): the follow-up */
      lock:'🔒 Boat Harbour: help Sal at the Salty Gull with his fish emergency first.',
      desc:'After the fish emergency, Sal never wants to run out again. His standing order has to go down to the fish market at the Boat Harbour.',
      task:'Walk to the Boat Harbour and give Sal’s order to Auctioneer Marge',taskLabel:'📦 Give Sal’s order to Auctioneer Marge',back:'Tell Sal the fish is on its way',
      open:[{who:'Sal',text:'Kip! Never again, that fish emergency. I’ve written a standing order for the fish market. Take it down to the Boat Harbour, would you?'},{who:'Sal',text:'Follow the BOAT HARBOUR signpost south, past the ferris wheel. Marge runs the fish market: you can’t miss her, she’s the loud one.'}],
      done:[{who:'Auctioneer Marge',text:'Sal’s order? Again? That gull eats more fish than his customers! Tell him two crates, on the next boat.'}],
      thanks:[{who:'Sal',text:'Two crates! You’re a lifesaver. Come back any time: the harbour folk know your face now.'}],
      outro:'The Boat Harbour is open: Marge’s morning auction, Wes’s boatyard and Lou’s chips are a short walk south.'},
    {id:'fq_mkt',map:'fmkt',giver:'Rosa',npc:'rosa',coins:60,title:'Rosa’s Flower Crate',
      desc:'Rosa has a crate of fresh flowers for her cousin’s stall in the old Market hall on the Cappuccino Strip, and the doors are open again.',
      task:'Carry the crate into the Market hall, to the FLOWERS stall',taskLabel:'💐 Hand Rosa’s crate to the FLOWERS stall',back:'Tell Rosa the flowers arrived',
      open:[{who:'Rosa',text:'Kip, love, could you carry this crate to the FLOWERS stall in the Market hall? My back says no today.'},{who:'Rosa',text:'The hall door is on the Cappuccino Strip. Mind the daisies, they bruise.'}],
      done:[{who:'Flower stall',text:'From Rosa? Oh, these are beautiful. Tell her the sunflowers are already sold!'}],
      thanks:[{who:'Rosa',text:'Sold already? Ha! Here, for your trouble. The Market hall is a lovely spot for your coffee cart, you know.'}],
      outro:'The Market hall is open: stalls, a vintage corner for café decor and a spot for Kip’s pop-up coffee cart.'},
    {id:'fq_leigh',map:'fleigh',giver:'Skipper Lou',npc:'skipper',coins:70,title:'Skipper Lou’s Old Board',
      desc:'Skipper Lou learned to surf at Leighton Beach fifty years ago. Her old longboard belongs to the surf club, and it is time it went home.',
      task:'Walk north to Leighton Beach and return the board to the SURF CLUB',taskLabel:'🏄 Return Skipper Lou’s old board',back:'Tell Skipper Lou the board is home',
      open:[{who:'Skipper Lou',text:'See this old longboard? Borrowed it from the Leighton surf club in… let’s not say what year. Would you take it home for me?'},{who:'Skipper Lou',text:'North of the wharf, follow the LEIGHTON BEACH signpost. The club is up in the dunes.'}],
      done:[{who:'Surf coach',text:'Lou’s board! We’ve had its spot on the wall empty for years. You can borrow one of ours any time.'}],
      thanks:[{who:'Skipper Lou',text:'Home at last. Now go and catch a wave for me, Kip.'}],
      outro:'Leighton Beach is open: surf sessions and a beach clean-up every day.'},
    {id:'fq_mole',map:'fmole',giver:'the wheel operator',npc:'wheelop',coins:65,title:'The Little Red Lighthouse',
      desc:'From the top of the ferris wheel you can see a little red lighthouse at the end of the harbour mole. The wheel operator has never had time to walk out to it.',
      task:'Walk west along the Harbour Moles and photograph the little red lighthouse',taskLabel:'📷 Photograph the little red lighthouse',back:'Show the photo to the wheel operator',
      open:[{who:'Wheel operator',text:'Every ride, I see that little red lighthouse out on the mole. Twenty years, never once walked out there. Would you take a photo for me?'},{who:'Wheel operator',text:'West past the wharf, follow the HARBOUR MOLES signpost and keep walking till you run out of land.'}],
      done:[{who:'Kip',text:'Red lighthouse, blue water, a ferry heading home to Rottnest. Click.'}],
      thanks:[{who:'Wheel operator',text:'Look at that! Even prettier up close. This goes in my booth, right next to the ticket roll.'}],
      outro:'The Harbour Moles are open: ship spotting and deep-water fishing off the breakwater.'},
    {id:'fq_south',map:'fsouth',giver:'Pippo',npc:'nino',coins:70,title:'Pippo’s Sunday Flask',
      desc:'Every Sunday Pippo walks a flask of coffee down to his old friend Kai, the lifeguard at South Beach. This week the café is too busy.',
      task:'Walk south to South Beach and give the flask to Lifeguard Kai',taskLabel:'☕ Give Pippo’s flask to Lifeguard Kai',back:'Tell Pippo Kai got his coffee',
      open:[{who:'Pippo',text:'Kip, a favour between coffee people. My friend Kai is the lifeguard at South Beach. Every Sunday, I bring him a long black.'},{who:'Pippo',text:'Today the queue is out the door! Take the flask? South along the street, follow the SOUTH BEACH sign. Kai is by the red tower.'}],
      done:null,/* Kai's own lines (talkKai) */
      thanks:[{who:'Pippo',text:'He said the water is perfect? Then he is happy. Grazie, Kip: your next cappuccino is on me.'}],
      outro:'South Beach is open: swim between the flags, build a sandcastle and try Gina’s gelato.'}];
  const BY={};DEF.forEach(d=>{if(EDGES.off[d.map])return;BY[d.id]=d;
    quest({id:d.id,title:d.title,giver:d.giver,coins:d.coins,mood:d.mood,desc:d.desc,outro:d.outro,
      steps:[{l:'Talk to '+d.giver+' in Fremantle'},{l:d.task},{l:d.back}]});
    EDGES.lockMsg[d.map]=d.lock||'🔒 '+({fharb:'Boat Harbour',fmkt:'The Market hall',fleigh:'Leighton Beach',fmole:'The Harbour Moles',fsouth:'South Beach'})[d.map]+': '+d.giver.replace(/^the /,'The ')+' in Fremantle has a job for you first.';});
  const inZ=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  /* the freo-side way into a map: its gate (or the Market hall door) */
  function wayIn(map){const g=EDGES.gates.find(x=>x.k==='freo'&&x.to===map);if(g){const a=EDGES.place(g);if(a)return a;}const D=EDGES.doors.find(x=>x.a==='freo'&&x.b===map);return D?D.pos:null;}
  function wayOut(z){const g=EDGES.gates.find(x=>x.k===z&&x.to==='freo');if(g){const a=EDGES.place(g);if(a)return a;}try{const T=TRIPS[z];return T&&T.K&&(T.K.door||T.K.arrive);}catch(e){}return null;}
  function giverSpot(d){const p=npcAt(d.npc);return p?[p[0],p[1]+1]:null;}
  function talkGiver(d){const i=step(d.id);
    if(i===0){S.sq=S.sq||{};S.sq[d.id]=1;EDGES.open(d.map);try{save();}catch(e){}say(d.open,()=>toast('🔓 '+(EDGES.lockMsg[d.map]||'').replace(/^🔒 /,'').split(':')[0]+' is open now',3));return;}
    if(i===1){say1(d.giver.replace(/^the /,'The '),'Off you go! '+d.task+'.');return;}
    if(i===2){adv(d.id,d.thanks);return;}}
  function doTask(d){if(step(d.id)!==1)return;adv(d.id,d.done||[]);}
  /* tap points: the givers in Fremantle (until their quest is done), the task spot in each map while it is the current step */
  {const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{const z=inZ();
      Object.values(BY).forEach(d=>{const i=step(d.id);
        if(z==='freo'&&i<3&&(i>0||!d.req||d.req())){const p=giverSpot(d);if(p&&Math.hypot(player.x-p[0],player.z-p[1])<9)TT.push({x:p[0],z:p[1],r:1.9,label:(i===0?'❗ ':'💬 ')+'Talk to '+d.giver+(i===0?' · a job for Kip':i===1?' · '+d.title:' · '+d.back.toLowerCase()),act:()=>talkGiver(d)});}
        if(z===d.map&&i===1&&d.map!=='fsouth'){const p=TASK[d.map]();if(p){for(let k=TT.length-1;k>=0;k--)if(Math.hypot(TT[k].x-p[0],TT[k].z-p[1])<1.2)TT.splice(k,1);/* the errand beats the keeper's everyday button */TT.push({x:p[0],z:p[1],r:2,label:d.taskLabel,act:()=>doTask(d)});}}});}catch(e){}return TT;};}
  /* quest arrows and Take me there */
  const _tg=sqTarget;sqTarget=function(id){const d=BY[id];if(!d)return _tg.apply(this,arguments);const i=step(id),z=inZ();if(i>=3)return null;
    if(i===0&&d.req&&!d.req())return null;
    if(i===0||i===2){if(z==='freo'){const p=giverSpot(d);return p?{x:p[0],z:p[1],label:i===0?'Talk to '+d.giver:d.back}:null;}const o=wayOut(z);return o&&EDGES.maps[z]?{x:o[0],z:o[1],label:'Walk back to Fremantle'}:null;}
    if(z===d.map){const p=TASK[d.map]();return p?{x:p[0],z:p[1],label:d.task}:null;}
    if(z==='freo'){const p=wayIn(d.map);return p?{x:p[0],z:p[1],label:'Way to '+EDGES.maps[d.map].T.title.replace('Fremantle · ','')}:null;}
    const o=EDGES.maps[z]&&wayOut(z);return o?{x:o[0],z:o[1],label:'Walk back to Fremantle'}:null;};
  window.__FREOQ={DEF:BY,step,talk:id=>talkGiver(BY[id]),ready:id=>{const d=BY[id];return !d.req||d.req();},task:id=>doTask(BY[id]),wayIn,wayOut,giverSpot,TASK};
}catch(e){console.error('freoedges',e);}})();
