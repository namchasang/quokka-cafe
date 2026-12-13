// ---------- Hattie's harbour quests at Brick Outpost (Paul, 14 Dec 2026: 'ลองเขียนเควส' -> 'Ok') ----------
// Three side quests after Ted's 'Bricks for the Outpost' (part 188-outpost-quest), moved on only by this part:
//  1. Crane Hand for a Day (Hattie): load 3 pallets onto the barge with the crane (needle mini-game) -> 80 coins + 6 bricks,
//     then the daily 'Barge Day' at the crane: 3 loads a real day (RDAY), coins + bricks by hits.
//  2. Lights on the Headland (Keeper Wilma, a cormorant in hi-vis at the keeper's cottage): copper wire from the Harbour Store,
//     4 bricks for the lamp-room step, then light the lamp with her after 18:00 game time -> 100 coins, postcard 'oplight',
//     Deco Kit 'oplamp' (quest piece, into café storage).
//  3. A Boat Home (Hattie): take her letter to Gus on Rottnest, sail to the Outpost with him (free), let him meet Hattie on the
//     wharf -> 120 coins and the Rottnest -> Brick Outpost ferry in Gus's menu (`S.opq.route`).
// State `S.opq`. Pins + Take me there only. ?noopq2 = off. QA: window.__OPQ2.
const OPQ2_LIVE=false;/* Look Lab until Paul's OK: ?opq2 (remembered qc-opq2, ?noopq2 clears); with ?opq2 Ted's errand counts as done for testing */
(()=>{const q=location.search+location.hash;if(/[?&#]noopq2\b/.test(q)){try{localStorage.removeItem('qc-opq2');}catch(e){}return;}
let lab=/[?&#]opq2\b/.test(q);try{if(lab)localStorage.setItem('qc-opq2','1');else lab=localStorage.getItem('qc-opq2')==='1';}catch(e){}
if(!OPQ2_LIVE&&!lab)return;window.__OPQ2LAB=lab;
(function wait(){if(!window.__OUTPOSTQ||!window.__OUTPOST||typeof SIDEQ==='undefined'||!window.__BRICKQ){setTimeout(wait,700);return;}try{init();}catch(e){console.warn('opq2',e);}})();
function init(){
  const OP=window.__OUTPOST,BQ=window.__BRICKQ,OQ=window.__OUTPOSTQ,CX=OP.CX,CZ=OP.CZ;
  const W=(x,z)=>[CX+x,CZ+z];
  const HAT=[CX+7.2,CZ+5.4],CRANE=W(16,-5.6),STORE=W(-21,6.4),LAMP=W(-35.2,-31.6),WIL=W(-29.6,-24.6),FERRY=W(-4,-33),GUSO=W(5.2,6.4);
  const O=()=>{S.opq=S.opq||{};return S.opq;};
  const sq=id=>(S.sq&&S.sq[id])||0,setq=(id,i)=>{S.sq=S.sq||{};S.sq[id]=i;try{save();}catch(e){}};
  const here=()=>{try{return zoneOf(player.x);}catch(e){return '';}};
  const tedDone=()=>OQ.st()>=3||!!window.__OPQ2LAB;
  const sv=()=>{try{save();}catch(e){}};
  const payOut=n=>{const p=rw(n);S.coins+=p;S.earned=(S.earned||0)+p;return p;};
  const giveDeco=k=>{S.cafeOwn=S.cafeOwn||{};S.cafeOwn[k]=1;S.cafeInv=S.cafeInv||{};S.cafeInv[k]=(S.cafeInv[k]||0)+1;};
  const pick=a=>a[Math.random()*a.length|0];
  /* the needle mini-game from Brick Town quests 2; without it every tap counts */
  const needle=(o,cb)=>{try{if(window.__BRICKQ2&&__BRICKQ2.needle){__BRICKQ2.needle(o,cb);return;}}catch(e){}cb(o.rounds);};
  /* where a pin should point when the goal is in another map */
  const via=(zone,pt)=>{const z=here();if(z===zone)return pt;
    if(zone==='outpost'){if(z==='island')return (typeof gus!=='undefined'&&gus)?[gus.x,gus.z]:pt;if(z==='brk')return [1949.5,-21.9];return pt;}
    if(zone==='island'&&z==='outpost')return FERRY;return pt;};
  const done=(Q,id)=>{setq(id,Q.steps.length);if(S.track==='sq_'+id||S.track===id)S.track=null;sv();};

  /* ---------------- 1. Crane Hand for a Day ---------------- */
  const Q1={id:'op_crane',title:'Crane Hand for a Day',giver:'Harbour Master Hattie',zone:'outpost',mood:'fun',coins:80,
    desc:'The Outpost crane driver is off with a cold and the barge sails on the tide. Hattie wants Kip in the cab to swing three pallets of bricks aboard.',
    steps:[{l:'Talk to Harbour Master Hattie on the brick wharf',zone:'outpost',tp:()=>via('outpost',HAT),chk:()=>false},
      {get l(){return 'Load 3 pallets onto the barge with the crane ('+Math.min(3,O().pal||0)+'/3)';},zone:'outpost',tp:()=>via('outpost',CRANE),chk:()=>false},
      {l:'Tell Hattie the barge is loaded',zone:'outpost',tp:()=>via('outpost',HAT),chk:()=>false}],
    outro:'Hattie made Kip an honorary crane hand. Barge Day at the crane any day: three loads a day.'};
  /* ---------------- 2. Lights on the Headland ---------------- */
  const Q2={id:'op_light',title:'Lights on the Headland',giver:'Keeper Wilma',zone:'outpost',mood:'heart',coins:100,
    desc:'The Outpost lighthouse has been flickering. Keeper Wilma needs new copper wire for the lamp and a few bricks to mend the lamp-room step, then a hand to light it at dusk.',
    steps:[{l:'Talk to Keeper Wilma at the keeper’s cottage',zone:'outpost',tp:()=>via('outpost',WIL),chk:()=>false},
      {l:'Buy copper wire at the Harbour Store (15 coins)',zone:'outpost',tp:()=>via('outpost',STORE),chk:()=>false},
      {get l(){return 'Bring 4 bricks to the lighthouse step ('+Math.min(4,BQ.brickGet())+'/4 🧱)';},zone:'outpost',tp:()=>via('outpost',LAMP),chk:()=>false},
      {l:'Come back after 6 pm and light the lamp with Wilma',zone:'outpost',tp:()=>via('outpost',WIL),chk:()=>false}],
    outro:'The Outpost light shines every night again. Wilma gave Kip a little lighthouse lamp for the café.'};
  /* ---------------- 3. A Boat Home ---------------- */
  const Q3={id:'op_boat',title:'A Boat Home',giver:'Harbour Master Hattie',zone:'outpost',mood:'heart',coins:120,
    desc:'Boats sail from the Outpost to Rottnest, but none come back the other way. Hattie wants a proper ferry both ways, and there’s only one pelican to ask.',
    steps:[{l:'Talk to Hattie about a ferry to Rottnest',zone:'outpost',tp:()=>via('outpost',HAT),chk:()=>false},
      {l:'Give Hattie’s letter to Gus at the Rottnest jetty',zone:'island',tp:()=>via('island',(typeof gus!=='undefined'&&gus)?[gus.x,gus.z]:[0,0]),chk:()=>false},
      {l:'Sail to Brick Outpost with Gus (ask him at the jetty)',zone:'island',tp:()=>{const z=here();if(z==='outpost')return GUSO;return (typeof gus!=='undefined'&&gus)?[gus.x,gus.z]:[0,0];},chk:()=>false},
      {l:'Let Gus meet Hattie on the brick wharf',zone:'outpost',tp:()=>via('outpost',GUSO),chk:()=>false}],
    outro:'Gus checked every bollard, twice. The Rottnest jetty now has a ferry to Brick Outpost.'};
  SIDEQ.push(Q1,Q2,Q3);
  const st1=()=>sq('op_crane'),st2=()=>sq('op_light'),st3=()=>sq('op_boat');
  const D1=()=>st1()>=Q1.steps.length,D2=()=>st2()>=Q2.steps.length,D3=()=>st3()>=Q3.steps.length;

  /* ---------------- Hattie: her old chat first finishes Ted's errand, then these ---------------- */
  const _th=OQ.talkHattie;
  function talkHattie(){if(OQ.st()===2){_th();return;}if(!tedDone()){_th();return;}
    const a=st1();
    if(a===0){setq('op_crane',1);say([{who:'Harbour Master Hattie',text:'Kip, love, you’ve got steady paws. Crane driver’s off with a cold and the barge goes out on the tide.'},
      {who:'Harbour Master Hattie',text:'Ever swung a pallet? …No? Well, today you learn. Climb up by the crane and load me three.'}]);return;}
    if(a===1){if((O().pal||0)>=3){setq('op_crane',2);}else{say([{who:'Harbour Master Hattie',text:'Three pallets, love. The crane’s at the end of the wharf. Watch the swing.'}]);return;}}
    if(st1()===2){const p=payOut(Q1.coins);try{BQ.addBricks(6);}catch(e){}done(Q1,'op_crane');
      say([{who:'Harbour Master Hattie',text:'Look at that barge sit! Not one brick in the drink. You’re hired, honorary like.'},
        {who:'Harbour Master Hattie',text:'Come by any day for a Barge Day shift. Three loads, and I pay in coin and bricks.'},
        {who:'\u{1F49B} Side quest complete',text:Q1.title+' · +'+p+' coins · +6 🧱. '+Q1.outro}]);return;}
    const b=st3();
    if(D1()&&b===0){setq('op_boat',1);setq('op_boat',2);O().letter=1;sv();
      say([{who:'Harbour Master Hattie',text:'Here’s a thing that bothers me. Our boats sail to Rottnest every day, and not one sails back.'},
        {who:'Harbour Master Hattie',text:'Your pelican friend runs the Rottnest jetty, doesn’t he? Take him this letter. Tell him the Outpost would like a proper ferry, both ways.'},
        {who:'Kip',text:'Gus? He’ll want to see the harbour first. He always does.'}]);return;}
    if(b===2||b===3){say([{who:'Harbour Master Hattie',text:b===2?'Did Gus get my letter, love? The ferry home leaves from the end of the jetty.':'Bring him over, then. I’ve polished the bollards.'}]);return;}
    if(b===4&&here()==='outpost'){boatEnd();return;}
    say([{who:'Harbour Master Hattie',text:pick(['Mind the crane, love. It swings wider than you’d think.','Barge goes out with the tide. Bricks to half the coast, these days.','Ted still running that station like a Swiss watch? Thought so.',
      D3()?'Gus writes every week now. Complains about my knots. I complain about his.':'Wilma’s light keeps the barges off the rocks. Say hello if you’re up the headland.'])}]);}
  OQ.talkHattie=talkHattie;

  /* ---------------- the crane ---------------- */
  function crane(){
    if(st1()===1){needle({title:'🏗️ Swing the pallet aboard',hint:'Tap when the hook is over the barge (the gold). One pallet each good tap.',rounds:3,yes:'Landed!',no:'Splash… nearly',btn:'Drop!'},ok=>{
        O().pal=Math.min(3,(O().pal||0)+ok);sv();
        if(O().pal>=3){setq('op_crane',2);say([{who:'Kip',text:'Three pallets on the barge! Better tell Hattie.'}]);}
        else toast('🏗️ '+O().pal+'/3 pallets aboard. Try again!',2.4);});return;}
    if(!D1()){say([{who:'Kip',text:'That crane is huge. I’d better ask the harbour master before I touch anything.'}]);return;}
    const o=O(),d=typeof RDAY==='function'?RDAY():0;if(o.bday!==d){o.bday=d;o.bn=0;}
    if((o.bn||0)>=3){say([{who:'Harbour Master Hattie',text:'Barge is full for today, love. Come back tomorrow.'}]);return;}
    needle({title:'🏗️ Barge Day · load '+((o.bn||0)+1)+'/3',hint:'Three pallets a load. Tap in the gold.',rounds:3,yes:'Landed!',no:'Wobbly…',btn:'Drop!'},ok=>{
      o.bn=(o.bn||0)+1;const p=payOut(8+8*ok),br=ok*2;if(br)try{BQ.addBricks(br);}catch(e){}sv();
      toast('🏗️ Barge Day '+o.bn+'/3 · '+'★'.repeat(ok)+'☆'.repeat(3-ok)+' · +'+p+' coins'+(br?' · +'+br+' 🧱':''),3);});}

  /* ---------------- Keeper Wilma ---------------- */
  function talkWilma(){const a=st2();
    if(!tedDone()){say([{who:'Keeper Wilma',text:'New face on the headland. Any friend of Hattie’s is welcome up here.'}]);return;}
    if(a===0){setq('op_light',1);say([{who:'Keeper Wilma',text:'Forty years this light’s never missed a night. Lately it flickers like a candle in a draught.'},
      {who:'Keeper Wilma',text:'The old wire’s gone green. Fetch me a coil of copper wire from the Harbour Store, would you?'},
      {who:'Keeper Wilma',text:'And the lamp-room step cracked last winter. Four good Brick Town bricks would mend it.'}]);return;}
    if(a===1){say([{who:'Keeper Wilma',text:'Copper wire, love. The Harbour Store by the ferry terminal keeps it behind the counter.'}]);return;}
    if(a===2){say([{who:'Keeper Wilma',text:'Lovely wire. Now four bricks for that step. Leave them by the lighthouse door.'}]);return;}
    if(a===3){const T=S.time||0;if(!(T>=1080||T<300)){say([{who:'Keeper Wilma',text:'Everything’s ready. We light her at dusk: come back after six.'}]);return;}
      needle({title:'🗼 Light the lamp',hint:'Wire, wick, lens. Tap in the gold, two good taps light her.',rounds:3,yes:'Bright!',no:'Fizz…',btn:'Now!'},ok=>{
        if(ok<2){say([{who:'Keeper Wilma',text:'Steady now. Try again, she’s nearly there.'}]);return;}
        const p=payOut(Q2.coins);giveDeco('oplamp');try{S.pc=S.pc||{};if(!S.pc.oplight){S.pc.oplight=S.day;}}catch(e){}done(Q2,'op_light');O().lit=1;sv();
        say([{who:'Keeper Wilma',text:'There she goes! Look at that beam sweep the bay. The barges will sleep easy tonight.'},
          {who:'Keeper Wilma',text:'Take this little lamp for your café. Every harbour needs a light, even a café one.'},
          {who:'\u{1F49B} Side quest complete',text:Q2.title+' · +'+p+' coins · 🗼 Lighthouse lamp in your café storage · postcard: Outpost Light. '+Q2.outro}]);});return;}
    say([{who:'Keeper Wilma',text:pick(['Light’s been perfect since you fixed her. Not one flicker.','Hattie says you’re a crane hand now. Busy little quokka.','On a clear night you can see Rottnest’s light from up here. Just.'])}]);}
  function buyWire(){if(st2()!==1){say([{who:'Harbour Store',text:'Rope, tar, tins of biscuits, fishing hooks. Mind how you go.'}]);return;}
    if(!pay(15))return;
    setq('op_light',2);say([{who:'Harbour Store',text:'Copper wire for Wilma? She’s been on about that lamp for weeks. Here you go, a full coil.'}]);}
  function mendStep(){if(st2()!==2)return;const n=BQ.brickGet();if(n<4){say([{who:'Kip',text:'The step needs 4 bricks. I’ve got '+n+'. The barge shift or Brick Town’s kilns will sort me out.'}]);return;}
    BQ.addBricks(-4);setq('op_light',3);say([{who:'Kip',text:'Mortar, brick, tap tap… a good solid step. Now to wait for dusk.'}]);}

  /* ---------------- A Boat Home: Gus ---------------- */
  function gusLetter(){setq('op_boat',3);
    say([{who:'Captain Gus',text:'A letter? For me? …“The Outpost would like a ferry, both ways. Yours, Hattie, Harbour Master.”'},
      {who:'Captain Gus',text:'An owl running a harbour? …Fine. But I’m checking her bollards myself. We sail when you’re ready, Kip.'},
      {who:'Captain Gus',text:'Ask me at the jetty and we’ll take the tour boat round the north coast. No charge, it’s business.'}]);}
  function sailWithGus(){if(transit||VISIT)return;try{tripEnsure('outpost');}catch(e){}O().gusOut=1;sv();
    transit=true;fadeTarget=.95;toast('Sailing to Brick Outpost with Gus…',2);
    setTimeout(()=>{const p=landSpot();player.bike=false;player.carry=null;player.lying=false;player.x=p[0];player.z=p[1];try{player.mesh.position.set(p[0],groundY(p[0],p[1]),p[1]);}catch(e){}
      try{updateCamera(0,true);}catch(e){}try{hideOverlays();}catch(e){}fadeTarget=0;transit=false;S.seenZ=S.seenZ||{};S.seenZ.outpost=1;sv();toast('⚓ Brick Outpost',2.2);},900);}
  function landSpot(){const c=[W(-4,-1.2),W(-2,1.5),W(0,4),W(0,8),W(0,19.5)];for(const p of c){try{if(!blocked(p[0],p[1]))return p;}catch(e){return p;}}return c[c.length-1];}
  function boatEnd(){const p=payOut(Q3.coins);O().route=1;O().gusOut=0;done(Q3,'op_boat');
    say([{who:'Captain Gus',text:'Bollards: sound. Pilings: dry above the tide line. Fenders: …acceptable.'},
      {who:'Harbour Master Hattie',text:'Acceptable? Those are new tyres, you overgrown beak!'},
      {who:'Captain Gus',text:'…I like her. Right. From tomorrow the Rottnest jetty runs a ferry out here. Kip, you’ll find it in my menu.'},
      {who:'\u{1F49B} Side quest complete',text:Q3.title+' · +'+p+' coins. '+Q3.outro}]);}
  function ferryOut(){if(transit||VISIT)return;const fare=(typeof HUBS!=='undefined'&&HUBS.ferry.fare)||8;
    openTravel('⛴️ Outpost ferry','Rottnest · Main Jetty',[{id:'islop',name:'Brick Outpost · the port',note:'About 50 min · round the north coast',fare,btn:'Board',ride:()=>sailOut()}],'Hattie’s harbour, past the red cliffs.');}
  function sailOut(){if(transit||VISIT)return;try{tripEnsure('outpost');}catch(e){}transit=true;fadeTarget=.95;toast('Ferry to Brick Outpost…',1.8);
    setTimeout(()=>{const p=landSpot();player.x=p[0];player.z=p[1];player.bike=false;try{player.mesh.position.set(p[0],groundY(p[0],p[1]),p[1]);}catch(e){}try{updateCamera(0,true);}catch(e){}try{hideOverlays();}catch(e){}fadeTarget=0;transit=false;toast('⚓ Brick Outpost',2.2);},900);}
  if(typeof GUSDESK!=='undefined'&&GUSDESK.on){const _go=GUSDESK.open;GUSDESK.open=function(){if(st3()===2&&!overlay){gusLetter();return;}return _go.apply(this,arguments);};}

  /* ---------------- models: Keeper Wilma on the headland, Gus on the wharf while he visits ---------------- */
  const M={};let lt=performance.now();
  function mk(key,base,patch,pos,rot){if(M[key]||typeof ANIME_CHARS==='undefined')return;try{const C0=ANIME_CHARS.CAST;const sp=JSON.parse(JSON.stringify(C0[base]));patch(sp);
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar((base==='gus'?1.58:1.4)*.95/(sp.h||1.6));
      C.root.position.set(pos[0],groundY(pos[0],pos[1]),pos[1]);C.root.rotation.y=rot||0;scene.add(C.root);M[key]={C,pos};}catch(e){console.warn('opq2 npc',key,e);}}
  setInterval(()=>{try{const inOp=here()==='outpost';
    if(inOp&&TRIPS.outpost&&TRIPS.outpost.built){
      mk('wilma','mina',sp=>{sp.name='Wilma';sp.fur='#2a2c34';sp.fur2='#4a4e58';sp.acc=Object.assign({},sp.acc,{hivis:true,hat:{k:'captain',c:'#2a3a5a',b:'#f2c230'}});},WIL,.6);
      if(st3()===3||st3()===4)mk('gus','gus',sp=>{sp.acc=Object.assign({},sp.acc,{hivis:true});},GUSO,-.4);}
    const nw=performance.now(),dt=Math.min(.2,(nw-lt)/1000);lt=nw;
    for(const k in M){const m=M[k],vis=inOp&&(k!=='gus'||st3()===3||st3()===4);m.C.root.visible=vis;if(vis){try{m.C.update(dt,0);m.C.root.position.y=groundY(m.pos[0],m.pos[1]);}catch(e){}}}}catch(e){}},100);

  /* ---------------- tap points ---------------- */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(VISIT)return T;const z=here();
    if(z==='outpost'){
      const h=T.find(t=>t&&t.act===_th||/Harbour Master Hattie|Give Hattie/.test(t&&t.label||''));if(h&&tedDone()&&OQ.st()!==2){h.act=talkHattie;
        h.label=(st1()===0||st1()===2||(D1()&&st3()===0))?'Talk to Harbour Master Hattie · ❗':'Talk to Harbour Master Hattie';}
      if(tedDone())T.push({x:CRANE[0],z:CRANE[1],r:2,label:st1()===1?'🏗️ Crane · swing the pallets aboard':D1()?'🏗️ Barge Day · load the barge ('+(()=>{const o=O(),d=typeof RDAY==='function'?RDAY():0;return o.bday===d?(o.bn||0):0;})()+'/3 today)':'🏗️ The barge crane',act:crane});
      T.push({x:WIL[0],z:WIL[1],r:2.4,label:'Talk to Keeper Wilma'+(tedDone()&&(st2()===0||(st2()===3&&((S.time||0)>=1080||(S.time||0)<300)))?' · ❗':''),act:talkWilma});
      if(st2()===1)T.push({x:STORE[0],z:STORE[1],r:3,label:'🧵 Harbour Store · copper wire (15c)',act:buyWire});
      if(st2()===2)T.push({x:LAMP[0],z:LAMP[1],r:3,label:'🧱 Mend the lighthouse step (4 bricks)',act:mendStep});
      if(st3()===3||st3()===4)T.push({x:GUSO[0],z:GUSO[1],r:2.4,label:'Talk to Captain Gus · the harbour visit',act:()=>{if(st3()===3)setq('op_boat',4);boatEnd();}});}
    if(z==='island'&&typeof GUSDESK!=='undefined'&&GUSDESK.on){const L=(GUSDESK.list||[]).filter(x=>!/Brick Outpost/.test(x.label||''));
      if(st3()===3)L.unshift({label:'⛴️ Sail to Brick Outpost with Gus · free',act:sailWithGus});
      else if(O().route)L.push({label:'⛴️ Ferry to Brick Outpost · 50 min · '+((typeof HUBS!=='undefined'&&HUBS.ferry.fare)||8)+'c',act:ferryOut});
      GUSDESK.list=L;}
  }catch(e){}return T;};

  /* the postcard Wilma gives (no photo spot: the quest hands it over) */
  try{if(typeof PCS!=='undefined'&&!PCS.some(p=>p.id==='oplight')){PCS.push({id:'oplight',name:'Outpost Light',zone:'outpost',cat:'place',pos:()=>[],r:1});PC_TOTAL=PCS.filter(p=>!isSpecial(p.cat)).length;}}catch(e){}
  window.__OPQ2={Q1,Q2,Q3,talkHattie,talkWilma,crane,buyWire,mendStep,gusLetter,sailWithGus,boatEnd,ferryOut,O,M,st:()=>[st1(),st2(),st3()]};
}
})();
