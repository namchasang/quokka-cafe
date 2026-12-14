// ---------- Serpentine opening quests (Paul, 13 Dec 2026: 'ทำเควสเปิดแผนที่ละ 1 เควสจาก NPC ใน Serpentine ... sjar เควสต้องมาก่อน') ----------
// The four Serpentine edge maps (sjar north, srps south, sdam east, sscarp west; part 188-edgemaps / 188-edgemaps2) are live but locked.
// Each opens through one side quest from a person at the Serpentine Falls camp (zone srp). Accepting the quest calls EDGES.open(id),
// so the gate walks through from then on; the rest of the quest happens in the new map, then Kip reports back at the camp.
//   srp_jar   The Hiker on the North Track (Ranger Banjo, koala ranger)  -> sjar   (first: the way north to Timber Town)
//   srp_ent   Penny's Powered Site            (Penny, possum camper)     -> srps   (needs srp_jar done)
//   srp_dam   Dot's Lucky Paddle              (Dot, turtle paddler)      -> sdam   (needs srp_jar done)
//   srp_scarp Can You See Home?               (Orla, owl stargazer)      -> sscarp (needs srp_jar done)
// Quests sit in SIDEQ (zone srp) but only this part moves them on (steps have chk:false and no 'at', so sqTick never touches them).
// The camp cast are Anime Character Engine models drawn only while Kip is in their map. EDGES.lockMsg[id] tells a locked gate who to see.
// Look Lab ?serpq (SERPQ_LIVE=false until Paul's OK), ?noserpq = off. QA: __SERPQ (talk(id), at(id), QA.to(zone,lx,lz)).
var SERPQ_LIVE=false;/* Look Lab ?serpq (add &camppark to start at the camp) until Paul's OK */
const SERPQ={on:(SERPQ_LIVE||/[?&#]serpq\b/.test(location.search+location.hash))&&!/[?&#]noserpq\b/.test(location.search+location.hash)&&typeof EDGES!=='undefined'&&EDGES.on&&typeof CAMPPARK!=='undefined'&&CAMPPARK.on&&typeof ANIME_CHARS!=='undefined'};
window.__SERPQ=SERPQ;
if(SERPQ.on)(()=>{try{
  const zone=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  const step=id=>(S.sq&&S.sq[id])||0;
  const QS={};const done=id=>!!QS[id]&&step(id)>=QS[id].steps.length;
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const campOK=()=>!!(CAMPPARK.E&&CAMPPARK.CK);
  const fire=()=>{const r=CAMPPARK.CK.root.position;return[r.x,r.z];};
  const KW=k=>{try{return TRIPS[k].K.walk;}catch(e){return()=>true;}};
  const MC=k=>{try{return EDGES.maps[k].CX;}catch(e){return 0;}};
  /* ---------------- the cast ---------------- */
  const NPC={};SERPQ.NPC=NPC;
  const npc=(id,o)=>NPC[id]=Object.assign({id,h:1.5,C:null,x:null,z:null,cond:()=>true},o);
  const re=o=>sp=>{Object.keys(o).forEach(k=>{sp[k]=(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))?Object.assign({},sp[k]||{},o[k]):o[k];});};
  /* a free standing spot near (x,z) in map k: walkable round about, away from the others and the arrival spot */
  function freeAt(k,x,z,away){const W=KW(k);const F=k==='srp'&&campOK()?fire():null;for(let r=0;r<8;r+=.5)for(let a=0;a<16;a++){const t=a/16*6.283+r,X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r;
      if(F&&Math.hypot(X-F[0],Z-F[1])>6.4)continue;/* stay in the open camp clearing (its edge trees hide anyone under their crowns) */
      if(!(W(X,Z)&&W(X+.7,Z)&&W(X-.7,Z)&&W(X,Z+.7)&&W(X,Z-.7)))continue;if(Object.values(NPC).some(n=>n.x!=null&&n.k===k&&n!==away&&Math.hypot(n.x-X,n.z-Z)<2.4))continue;
      try{const A=TRIPS[k].K.arrive;if(A&&Math.hypot(A[0]-X,A[1]-Z)<2.2)continue;}catch(e){}return[X,Z];}return[x,z];}
  const ring=(dx,dz)=>()=>{const f=fire();return[f[0]+dx,f[1]+dz];};/* round the campfire, inside the clearing (radius ~6.6), on its far (north) side: the camera looks from +z over the south edge's tall crowns, which hide anyone standing in front of the fire */
  npc('banjo',{k:'srp',name:'Ranger Banjo',cast:'bob',h:1.5,want:ring(.8,-3.4),
    patch:re({name:'Ranger Banjo',fur:'#8c8e92',fur2:'#c4c6ca',hat:{k:'ranger',c:'#8a7a52',b:'#4a3a24'},acc:{shirt:null,pat:null,vest:'#a89a6a',vestPat:'ranger',vestTrim:'#6a5a3a',belt:'#3a2a1a',pouch:'#5a4a2a'},
      cloth:{shirt:'#a89a6a',pat:'ranger',trim:'#6a5a3a',pants:'#5a5a3a',boots:'#4a3020',belt:'#3a2a1a',pouch:'#5a4a2a',shorts:false,long:true,longBoots:true},prop:null})});
  npc('penny',{k:'srp',name:'Penny',cast:'remy',h:1.45,want:ring(1.4,-6),
    patch:re({name:'Penny',fur:'#8a7a70',fur2:'#e4dcd4',hat:{k:'straw',c:'#e8d4a0',b:'#d8604a'},acc:{scarf:'#e8b84a'},cloth:{shirt:'#3a9ac8',pat:'floral',trim:'#f6e8c8',pants:'#e8dcc0',boots:'#6a4a32',apron:null,hood:null,shorts:true},prop:null})});
  npc('dot',{k:'srp',name:'Dot',cast:'nonna',h:1.3,want:ring(2.9,-4.8),
    patch:re({name:'Dot',fur:'#6aa078',fur2:'#d0e0b0',face:{glasses:null},prop:null,hat:{k:'cap',c:'#e8402e',b:'#f4f0e6'},acc:{scarf:null,vest:'#f08a2a',vestTrim:'#f4f0e6'},cloth:{shirt:'#2f8ac8',pat:'plain',trim:'#f4f0e6',pants:'#2a3a5a',boots:'#d8d4c8',long:false,shorts:true,scarf:null}})});
  npc('orla',{k:'srp',name:'Orla',cast:'hoot',h:1.35,want:ring(-1.8,-5.2),
    patch:re({name:'Orla',fur:'#6a5a6a',fur2:'#c8bcc8',face:{glasses:null},acc:{vest:'#2a3a6a',vestPat:'knit',vestTrim:'#f2c230',scarf:'#f2c230'},cloth:{shirt:'#2a3a6a',pat:'plain',trim:'#f2c230',pants:'#3a3a4a',boots:'#2a2a30',scarf:'#f2c230'}})});
  /* the lost hiker, sitting it out beside the Jarrah Forest track until Kip finds him */
  npc('hal',{k:'sjar',name:'Hal the hiker',cast:'mina',h:2,cond:()=>step('srp_jar')===1,want:()=>[MC('sjar')-.4,-27],/* in the open beside the track (the forest floor is in deep shade) */
    patch:re({name:'Hal',fur:'#f2f0ea',fur2:'#ffffff',hat:{k:'bucket',c:'#6a8a4a',b:'#4a6a3a'},acc:{scarf:'#c84a3a',satchel:'#8a5a32',strap:'#5a3a22'},cloth:{shirt:'#c84a3a',pat:'plain',trim:'#f2e6c8',pants:'#5a5a3a',boots:'#6a4a32',shorts:true}})});
  function mk(n){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[n.cast]));if(n.patch)n.patch(sp);const C=ANIME_CHARS.create(sp,{gammaOut:true});
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});C.root.__islKeep=1;C.root.scale.setScalar(n.h*.95/(sp.h||1.6));return C;}
  const at=id=>{const n=NPC[id];if(n.x==null){try{const w=n.want();const p=freeAt(n.k,w[0],w[1],n);n.x=p[0];n.z=p[1];}catch(e){return null;}}return[n.x,n.z];};
  SERPQ.at=at;
  let lt=performance.now();
  setInterval(()=>{const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;const z=zone();
    for(const k in NPC){const n=NPC[k];let want=false;try{want=running&&!VISIT&&z===n.k&&TRIPS[n.k]&&TRIPS[n.k].built&&(n.k!=='srp'||campOK())&&n.cond();}catch(e){}
      if(want&&!n.C){const P=at(k);if(!P)continue;try{n.C=mk(n);}catch(e){console.warn('serpq npc',k,e);n.cond=()=>false;continue;}n.C.root.position.set(P[0],groundY(P[0],P[1]),P[1]);n.C.root.rotation.y=0;scene.add(n.C.root);}
      else if(!want&&n.C){scene.remove(n.C.root);n.C=null;}
      if(n.C){const dx=player.x-n.x,dz=player.z-n.z;if(Math.hypot(dx,dz)<7){const a=Math.atan2(dx,dz);const r=n.C.root.rotation.y,df=((a-r+Math.PI*3)%(Math.PI*2))-Math.PI;n.C.root.rotation.y=r+df*Math.min(1,dt*4);}
        try{n.C.update(dt,0);}catch(e){}}}},50);
  /* ---------------- quests ---------------- */
  function quest(q){q.zone='srp';q.mood=q.mood||'heart';q.steps.forEach(s=>{s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i===1&&q.opens){EDGES.open(q.opens);L.push({who:'🔓 New way open',text:q.openMsg});}
    if(i>=q.steps.length){const pay=rw(q.coins);S.coins+=pay;L.push({who:(q.mood==='funny'?'\u{1F602} ':'\u{1F49B} ')+'Side quest complete',text:q.title+' · +'+pay+' coins. '+q.outro});if(S.track==='sq_'+id)S.track=null;}
    try{save();}catch(e){}say(L,cb);}
  const FIRST='srp_jar';
  quest({id:'srp_jar',opens:'sjar',title:'The Hiker on the North Track',giver:'Ranger Banjo',coins:70,
    desc:'A hiker headed up the north track this morning and hasn’t radioed in. Ranger Banjo opens the Jarrah Forest track so Kip can go and look for him.',
    openMsg:'The north track to the Jarrah Forest is open. Walk off the top of the camp map.',
    steps:[{l:'Talk to Ranger Banjo at the camp',zone:'srp',tp:()=>at('banjo')},{l:'Find the lost hiker in the Jarrah Forest',zone:'sjar',tp:()=>at('hal')},{l:'Tell Ranger Banjo the hiker is safe',zone:'srp',tp:()=>at('banjo')}],
    outro:'Banjo marks the Jarrah track open on the park board. Past the forest, the old timber road runs north over a valley towards Timber Town.'});
  quest({id:'srp_ent',opens:'srps',title:'Penny’s Powered Site',giver:'Penny',coins:55,mood:'funny',
    desc:'Penny’s caravan battery is flat again and the camp has no power. She wants a powered site at the Park Entrance camp park, but someone has to book it at the Ranger Station.',
    openMsg:'The track south to the Park Entrance is open. Walk off the bottom of the camp map.',
    steps:[{l:'Talk to Penny at the camp',zone:'srp',tp:()=>at('penny')},{l:'Book a powered site at the Ranger Station (Park Entrance)',zone:'srps',tp:()=>BOOK()},{l:'Tell Penny her site is booked',zone:'srp',tp:()=>at('penny')}],
    outro:'Penny can finally run her kettle, her fairy lights and her tiny fridge all at once. She calls it “living the dream”.'});
  quest({id:'srp_dam',opens:'sdam',title:'Dot’s Lucky Paddle',giver:'Dot',coins:60,
    desc:'Dot has paddled the reservoir every summer with the same lucky paddle. She left it at the Kayak Hire last year and her old legs don’t do the hill any more.',
    openMsg:'The track east to the Dam Lookout is open. Walk off the right side of the camp map.',
    steps:[{l:'Talk to Dot at the camp',zone:'srp',tp:()=>at('dot')},{l:'Fetch Dot’s lucky paddle from the Kayak Hire (Dam Lookout)',zone:'sdam',tp:()=>PADDLE()},{l:'Bring the paddle back to Dot',zone:'srp',tp:()=>at('dot')}],
    outro:'Dot hugs the paddle like an old friend. She says you can borrow it for the kayak race any time. (You can’t. She sleeps with it.)'});
  quest({id:'srp_scarp',opens:'sscarp',title:'Can You See Home?',giver:'Orla',coins:60,
    desc:'Orla the stargazer swears that on a clear day you can see Rottnest from the Scarp Lookout telescope. Kip has to see for himself.',
    openMsg:'The track west to the Scarp Lookout is open. Walk off the left side of the camp map.',
    steps:[{l:'Talk to Orla at the camp',zone:'srp',tp:()=>at('orla')},{l:'Look for Rottnest through the telescope at the Scarp Lookout',zone:'sscarp',tp:()=>SCOPE()},{l:'Tell Orla what you saw',zone:'srp',tp:()=>at('orla')}],
    outro:'Orla writes “Kip saw home from here” in her sky book, next to a tiny drawing of the island.'});
  const BOOK=()=>[MC('srps')+15.6,9.4],PADDLE=()=>[MC('sdam')-34,-9.4],SCOPE=()=>[MC('sscarp')-6,3.2];
  /* the gate in map a that leads to map b */
  const gate=(a,b)=>{try{const g=EDGES.gates.find(g=>g.k===a&&g.to===b);return g?EDGES.place(g):null;}catch(e){return null;}};
  /* ---------------- talking ---------------- */
  const WAIT={penny:'Penny',dot:'Dot',orla:'Orla'};
  function talk(id){const n=NPC[id];
    if(id==='banjo'){const s=step('srp_jar');
      if(s===0){adv('srp_jar',[{who:'Ranger Banjo',text:'G’day, Kip. Ranger Banjo. Bit of a worry this morning: a hiker called Hal went up the north track at sunrise and hasn’t radioed in.'},
        {who:'Ranger Banjo',text:'The Jarrah Forest track’s been shut since the storm, but I’ll open it for you. Find Hal for me? He wears a green bucket hat. Hard to miss, hard to shut up.'}]);return;}
      if(s===1){say1('Ranger Banjo','Any sign of Hal? The forest is north, off the top of the camp. Follow the track.');return;}
      if(s===2){adv('srp_jar',[{who:'Ranger Banjo',text:'Twisted ankle and a long chat with a kookaburra? That’s Hal all right. Thanks, Kip. I’ll walk him down myself.'},
        {who:'Ranger Banjo',text:'The Jarrah track stays open now. Penny, Dot and Orla were all asking about the other tracks too. Go and have a yarn with them.'}]);return;}
      say1('Ranger Banjo',['Past the Jarrah Forest the old timber road crosses a big valley. Timber Town is up there, in the mountains.','Fallen sticks only for the fire, mind. Never snap a branch off a living tree.','Saw a black cockatoo pair at dawn. Six-thirty, right on time.'][(S.day||0)%3]);return;}
    const q={penny:'srp_ent',dot:'srp_dam',orla:'srp_scarp'}[id];const s=step(q);
    if(s===0&&!done(FIRST)){say1(n.name,{penny:'Banjo’s asked everyone to stay off the side tracks till that lost hiker turns up. Help him first, love, then come and see me.',
      dot:'Not today, dear. Banjo’s looking for a lost hiker and nobody goes up the tracks till he’s found. Give him a hand first.',
      orla:'Banjo is worried about a hiker on the north track. Find him first. The stars can wait, they’ve waited a long time.'}[id]);return;}
    if(id==='penny'){
      if(s===0){adv(q,[{who:'Penny',text:'Kip! My caravan battery’s flat. Again. No kettle, no fairy lights, no tiny fridge. I’m roughing it here.'},{who:'Penny',text:'Down at the Park Entrance there’s a camp park with powered sites. Could you nip down and book me one at the Ranger Station? Ranger Wren runs the desk.'}]);return;}
      if(s===1){say1('Penny','The Park Entrance is south, off the bottom of the camp. Ranger Station, the green-roofed one. Tell Wren it’s for Penny. She knows.');return;}
      if(s===2){adv(q,[{who:'Penny',text:'Site 4, powered, next to the toilets? You beauty! Fairy lights tonight!'}]);return;}
      say1('Penny','Kettle’s on down at site 4 whenever you’re passing. Bring your own mug, I only have the one.');return;}
    if(id==='dot'){
      if(s===0){adv(q,[{who:'Dot',text:'Hello, dear. Sixty summers I’ve paddled that reservoir with the same paddle. Then last year I left it at the Kayak Hire like a silly old thing.'},{who:'Dot',text:'The dam’s east of here, up the hill. My knees say no. Would you fetch it? Red blade, my name on the shaft.'}]);return;}
      if(s===1){say1('Dot','East of the camp, dear, off the right-hand side. The Kayak Hire is the little cottage by the car track.');return;}
      if(s===2){adv(q,[{who:'Dot',text:'Oh, there she is! Still got my initials. And a spider. Hello, spider.'}]);return;}
      say1('Dot','Kayak race on the reservoir, three a day. I’d enter, but I’d win, and that’s not fair on the young ones.');return;}
    if(id==='orla'){
      if(s===0){adv(q,[{who:'Orla',text:'Kip! You live on Rottnest, yes? Then you must see this. From the Scarp Lookout telescope, on a clear day, you can see your island.'},{who:'Orla',text:'Nobody believes me. The lookout is west, at the edge of the hills. Go and look, then come back and tell me I’m right.'}]);return;}
      if(s===1){say1('Orla','West of the camp, off the left side. The telescope is on the lookout deck at the hill’s edge.');return;}
      if(s===2){adv(q,[{who:'Kip',text:'You were right! A thin blue line, then a little smudge with a lighthouse on it. That’s home.'},{who:'Orla',text:'HA! I knew it. Oh, I’m writing this down. “Kip saw home from here.”'}]);return;}
      say1('Orla',(typeof NIGHT!=='undefined'&&NIGHT>.5)?'Look up! That fuzzy patch is the Small Magellanic Cloud. A whole other galaxy, just hanging there.':'Come back after dark. The Scarp Lookout has the best night sky in the hills.');return;}}
  SERPQ.talk=talk;
  /* step actions inside the new maps */
  function halTalk(){if(step('srp_jar')!==1)return;adv('srp_jar',[{who:'Hal',text:'Oh! Hello! Are you from the camp? I sat down to watch a kookaburra and my ankle went funny. Then the kookaburra laughed at me. Rude.'},
      {who:'Kip',text:'Ranger Banjo sent me. Can you walk?'},{who:'Hal',text:'Slowly, with a stick and a lot of complaining. Tell Banjo I’m fine. I’ll hobble back down the track.'}]);}
  function book(){if(step('srp_ent')!==1)return;adv('srp_ent',[{who:'Ranger Wren',text:'A powered site for Penny? Again? Her battery is flatter than a pancake. Site 4, then. Here’s the tag for her van.'}]);}
  function paddle(){if(step('srp_dam')!==1)return;adv('srp_dam',[{who:'Kip',text:'Red blade, “DOT” carved on the shaft, hanging behind the life jackets. Found it!'},{who:'Kayak hire',text:'Dot’s paddle? Take it, love. It’s been scaring the customers.'}]);}
  function scope(){if(step('srp_scarp')!==1)return;adv('srp_scarp',[{who:'Kip',text:'Over the farms, past the city, a thin blue line... and there! A little island with a lighthouse. That’s Rottnest! That’s home!'}]);}
  /* ---------------- tap points ---------------- */
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{const z=zone();
      if(z==='srp'&&campOK())['banjo','penny','dot','orla'].forEach(id=>{const n=NPC[id];if(!n.C)return;const q={banjo:'srp_jar',penny:'srp_ent',dot:'srp_dam',orla:'srp_scarp'}[id];
        const s=step(q),fresh=s===0&&(id==='banjo'||done(FIRST)),back=s===2;TT.push({x:n.x,z:n.z+1.1,r:1.7,label:(fresh?'❗ ':back?'✅ ':'💬 ')+'Talk to '+n.name,act:()=>talk(id)});});
      if(z==='sjar'&&NPC.hal.C)TT.push({x:NPC.hal.x,z:NPC.hal.z+1.1,r:1.8,label:'🥾 Talk to Hal the hiker',act:halTalk});
      if(z==='srps'&&step('srp_ent')===1){const p=BOOK();TT.push({x:p[0],z:p[1],r:1.8,label:'📋 Book Penny’s powered site',act:book});}
      if(z==='sdam'&&step('srp_dam')===1){const p=PADDLE();TT.push({x:p[0],z:p[1],r:1.8,label:'🛶 Ask for Dot’s lucky paddle',act:paddle});}
      if(z==='sscarp'&&step('srp_scarp')===1){const t=TT.find(t=>/Telescope/.test(t.label||''));if(t){const a0=t.act;t.label='🔭 Look for Rottnest through the telescope';t.act=()=>{scope();};}else{const p=SCOPE();TT.push({x:p[0],z:p[1],r:1.6,label:'🔭 Look for Rottnest through the telescope',act:scope});}}
    }catch(e){}return TT;};
  /* Take me there: the step's map, else the gate towards it, else Marlo's van on the island */
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const s=q.steps[step(id)];if(!s)return null;const z=zone();
    if(s.zone===z){const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;}
    if(z==='srp'){const g=gate('srp',s.zone);return g?{x:g[0],z:g[1],label:'Walk to '+(TOWN_NAME[s.zone]||s.zone)}:null;}
    if(['sjar','srps','sdam','sscarp'].includes(z)){const g=gate(z,'srp');return g?{x:g[0],z:g[1],label:'Walk back to Serpentine Falls'}:null;}
    if(z==='island'){const C=window.__CAMPFISH,d=C&&(C.door||C.npc);return d?{x:d.x,z:d.z,label:'Ride to Serpentine Falls with Marlo'}:null;}return null;};
  /* the quest list names the place */
  const _sq=sqQuests;sqQuests=function(){return _sq().map(r=>{const id=String(r.id).replace(/^sq_/,'');if(QS[id])r.giver=QS[id].giver+' · Serpentine Falls';return r;});};
  /* locked gates say who to see */
  const MSG={sjar:()=>'🔒 The Jarrah Forest track is closed. Talk to Ranger Banjo at the camp.',
    srps:()=>done(FIRST)?'🔒 The Park Entrance track is closed. Talk to Penny at the camp.':'🔒 The Park Entrance track is closed. Help Ranger Banjo at the camp first.',
    sdam:()=>done(FIRST)?'🔒 The Dam Lookout track is closed. Talk to Dot at the camp.':'🔒 The Dam Lookout track is closed. Help Ranger Banjo at the camp first.',
    sscarp:()=>done(FIRST)?'🔒 The Scarp Lookout track is closed. Talk to Orla at the camp.':'🔒 The Scarp Lookout track is closed. Help Ranger Banjo at the camp first.'};
  Object.keys(MSG).forEach(id=>{try{Object.defineProperty(EDGES.lockMsg,id,{get:MSG[id],enumerable:true,configurable:true});}catch(e){}});
  /* QA */
  SERPQ.QS=QS;SERPQ.step=step;SERPQ.QA={to:(k,lx,lz)=>{try{tripEnsure(k);}catch(e){}const x=(TRIPS[k].x1+TRIPS[k].x2)/2+lx;player.x=x;player.z=lz;try{player.mesh.position.set(x,groundY(x,lz),lz);}catch(e){}updateCamera(0,true);},
    halTalk,book,paddle,scope};
}catch(e){console.error('serpq',e);}})();
