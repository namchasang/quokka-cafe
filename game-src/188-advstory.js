// ---------- Adventurer story, Lv 26-50 (Paul, 20 Dec 2026: 'ทำ Lv 26–50 story quests') ----------
// Design: claude/quokka-cafe-adventurer-main-story-lv50.md section 2 ("The Bitter Season"), with the two beach bosses added since.
// After Queen Weaver (Lv 26) the story follows the Frost Shards: every boss leaves something cold that points north.
//   st_plains   Ch 6  Plains Hunt          Lv 32  Wildflower Plains  Banksia (honey stall)  10 plains monsters, 3 honey bait pots, Thorny-Strider
//   st_digs     Ch 7  Diggings Danger      Lv 42  Old Diggings       Rusty (Miner's Hut)    12 monsters, 4 cold shafts, Goanna-Brute, Goanna-Fiend
//   st_hero     Ch 8  Guild Hero           Lv 46  Adventurer Pub     Moss                   the boss keepsakes on the bar; Act 2 (Columbus) teased
//   st_gale     Coast Wind on the Water    Lv 38  Leighton Beach     Breaker (surf club)    10 beach monsters, 3 gale feathers, Galecrest Ray (Lv 44)
//   st_coral    Coast The Coral Crown      Lv 44  South Beach        Marina (diver)         12 beach monsters, 4 coral pieces, Coral Regent (Lv 50)
// Chapter numbers and levels follow part 188-bwquest ADVLV (Paul, 20 Dec 2026: the last quest at Lv 46): Plains -> Diggings -> Guild Hero.
// The two coast chapters are extra story for Lv 38-50: Wind on the Water opens at Lv 38, The Coral Crown after it.
// Same machinery as part 188-jobquests (SIDEQ quests moved on only by this part; kills from the battle scene through __JOBQ.kill, which this
// part wraps). Finishing a chapter pays coins and quest XP (part 188-questxp, server table qc_battle_quest_xp). Players see the chapters only
// with GM accounts or ?advstory until Paul says 'ขึ้นเกมได้' (ADVS_PLAYERS). ?noadvstory = off. QA: __ADVS.
var ADVS_PLAYERS=true;/* live for every battle player (Paul, 20 Dec 2026: 'เปิดเนื้อเรื่อง Ch 6–8 ให้ผู้เล่นทุกคนเลย') */
const ADVS={on:!/[?&#]noadvstory\b/.test(location.search+location.hash)&&typeof SIDEQ!=='undefined'&&typeof ANIME_CHARS!=='undefined'&&typeof EDGES!=='undefined'};
window.__ADVS=ADVS;
if(ADVS.on)(()=>{try{
  const zone=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  const ok=()=>{try{return running&&!VISIT&&((ADVS_PLAYERS&&typeof brewAllowed==='function'&&brewAllowed())||isGM()||/[?&#]advstory\b/.test(location.search+location.hash));}catch(e){return false;}};
  const A=()=>{S.advs=S.advs||{};S.advs.c=S.advs.c||{};S.advs.g=S.advs.g||{};S.advs.keep=S.advs.keep||{};return S.advs;};
  const step=id=>(S.sq&&S.sq[id])||0;
  const done=id=>{const q=QS[id];return !!q&&step(id)>=q.steps.length;};
  const kLv=()=>{try{return S.fernRun?.lv||1;}catch(e){return 1;}};
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const cx=k=>{try{const T=TRIPS[k];return(T.x1+T.x2)/2;}catch(e){return 0;}};
  const KW=k=>{try{return TRIPS[k].K.walk;}catch(e){return()=>true;}};
  const MAPN={bsalt:'Salt Lake',tgorge:'Valley Bridge',bflow:'Wildflower Plains',bdig:'Old Diggings',fleigh:'Leighton Beach',fsouth:'South Beach',fernpub:'the Adventurer Pub'};
  /* ---------------- the cast ---------------- */
  const NPC={};ADVS.NPC=NPC;
  const npc=(id,o)=>NPC[id]=Object.assign({id,h:1.5,C:null,x:null,z:null},o);
  const re=o=>sp=>{Object.keys(o).forEach(k=>{sp[k]=(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))?Object.assign({},sp[k]||{},o[k]):o[k];});};
  function freeAt(k,x,z,away,gap){const W=KW(k);const g=gap||2.4;for(let r=0;r<10;r+=.5)for(let a=0;a<16;a++){const t=a/16*6.283+r,X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r;
      if(!(W(X,Z)&&W(X+.7,Z)&&W(X-.7,Z)&&W(X,Z+.7)&&W(X,Z-.7)))continue;
      if(Object.values(NPC).some(n=>n.x!=null&&n.k===k&&n!==away&&Math.hypot(n.x-X,n.z-Z)<g))continue;
      try{const A0=TRIPS[k].K.arrive;if(A0&&Math.hypot(A0[0]-X,A0[1]-Z)<2.2)continue;}catch(e){}return[X,Z];}return[x,z];}
  npc('banksia',{k:'bflow',name:'Banksia',cast:'remy',h:1.4,want:()=>[cx('bflow')+26,-6],
    patch:re({name:'Banksia',fur:'#8a7a6a',fur2:'#e0d2bc',hat:{k:'straw',c:'#e8c878',b:'#c8a050'},acc:{scarf:'#f2c230'},cloth:{shirt:'#c8783a',pat:'plain',trim:'#f4f0e6',apron:'#f2e2b8',pants:'#5a4a3a',boots:'#4a3020',shorts:false,long:true}})});
  npc('rusty',{k:'bdig',name:'Rusty',cast:'bob',h:1.5,want:()=>[cx('bdig')+5.5,-1.2],
    patch:re({name:'Rusty',fur:'#8a7a6e',fur2:'#c8b8a8',acc:{hivis:true,shirt:null,pat:null},hat:{k:'hard',c:'#e8c030',b:'#b89820'},prop:null,cloth:{shirt:'#7a4a2a',pat:'plain',trim:'#f4f0e6',pants:'#3a3a4a',boots:'#4a3020',shorts:false,long:true}})});
  npc('breaker',{k:'fleigh',name:'Breaker',cast:'mina',h:1.35,want:()=>[cx('fleigh')+24,34],
    patch:re({name:'Breaker',hat:{k:'cap',c:'#e8402e',b:'#b8301e'},acc:{scarf:'#f2c230'},cloth:{shirt:'#e8402e',pat:'plain',trim:'#f4f0e6',pants:'#2a4a7a',shorts:true}})});
  npc('marina',{k:'fsouth',name:'Marina',cast:'nonna',h:1.3,want:()=>[cx('fsouth')-3,4],
    patch:re({name:'Marina',fur:'#4a8a8a',fur2:'#c8e8d8',shell:'#3a5a6a',shellRim:'#e8c890',acc:{scarf:'#e86a8a'}})});
  /* Ch 3-5 (Paul, 20 Dec 2026: 'สร้างเลย เสร็จแล้วขึ้นเกมจริง'; script claude/quokka-cafe-adventurer-story-quests.md): Lunch Tin, Salt Lake Guardian, Bridge Weaver */
  npc('wally',{k:'bsalt',name:'Wally',cast:'remy',h:1.3,want:()=>[cx('bsalt')-34,22],
    patch:re({name:'Wally',fur:'#8e8f96',fur2:'#e6e2da',hat:null,acc:{scarf:'#7ab0d8'},cloth:{shirt:'#7ab0d8',pat:'plain',trim:'#f4f0e6',pants:'#5a5a6a',boots:'#4a3020',shorts:false,long:true}})});
  npc('skipper',{k:'bsalt',name:'Skipper Flo',cast:'mina',h:1.35,want:()=>[cx('bsalt')-24,22],
    patch:re({name:'Skipper Flo',hat:{k:'cap',c:'#2a5a9a',b:'#1e4478'},acc:{scarf:'#f4f0e6'},cloth:{shirt:'#f4f0e6',pat:'plain',trim:'#2a5a9a',pants:'#2a4a7a',shorts:true}})});
  npc('tamsin',{k:'tgorge',name:'Tamsin',cast:'bob',h:1.5,want:()=>[cx('tgorge')+8,33],
    patch:re({name:'Tamsin',fur:'#7a6a5a',fur2:'#d8c8b0',acc:{hivis:false},hat:{k:'cap',c:'#8a5a2a',b:'#6a4220'},cloth:{shirt:'#4a7a4a',pat:'plain',trim:'#f4f0e6',pants:'#4a3a2a',boots:'#4a3020',shorts:false,long:true}})});
  function mk(n){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[n.cast]));if(n.patch)n.patch(sp);const C=ANIME_CHARS.create(sp,{gammaOut:true});
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});C.root.__islKeep=1;C.root.scale.setScalar(n.h*.95/(sp.h||1.6));return C;}
  const at=id=>{const n=NPC[id];if(n.x==null){try{const w=n.want();const p=freeAt(n.k,w[0],w[1],n);n.x=p[0];n.z=p[1];}catch(e){return null;}}return[n.x,n.z];};
  ADVS.at=at;
  let lt=performance.now();
  setInterval(()=>{const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;const z=zone();
    for(const k in NPC){const n=NPC[k];let want=false;try{want=ok()&&z===n.k&&TRIPS[n.k]&&TRIPS[n.k].built;}catch(e){}
      if(want&&!n.C){const P=at(k);if(!P)continue;try{n.C=mk(n);}catch(e){console.warn('advs npc',k,e);n.k='';continue;}n.C.root.position.set(P[0],groundY(P[0],P[1]),P[1]);scene.add(n.C.root);}
      else if(!want&&n.C){scene.remove(n.C.root);n.C=null;}
      if(n.C){const dx=player.x-n.x,dz=player.z-n.z;if(Math.hypot(dx,dz)<7){const a=Math.atan2(dx,dz);const r=n.C.root.rotation.y,df=((a-r+Math.PI*3)%(Math.PI*2))-Math.PI;n.C.root.rotation.y=r+df*Math.min(1,dt*4);}
        try{n.C.update(dt,0);}catch(e){}}}},50);
  /* ---------------- quests ---------------- */
  const QS={};ADVS.QS=QS;
  const SPOT={};
  function spots(id,idx,wants){const key=id+':'+idx;if(SPOT[key])return SPOT[key];const k=QS[id].zone,out=[];wants().forEach(w=>{const p=freeAt(k,w[0],w[1],null,1.6);if(!out.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<1.6))out.push(p);});return SPOT[key]=out;}
  const got=(id,idx)=>A().g[id+':'+idx]||[];
  const kc=(id,idx)=>A().c[id+':'+idx]||0;
  const K=(id,idx,t,n,what)=>({get l(){return t+' ('+Math.min(n,kc(id,idx))+'/'+n+')';},kill:{n,what}});
  const G=(id,idx,t,n,wants,verb,msg)=>({get l(){return t+' ('+Math.min(n,got(id,idx).length)+'/'+n+')';},gather:{n,wants,verb,msg}});
  const T=(l,tp)=>({l,tp,talk:true});
  function def(q){QS[q.id]=q;q.steps=q.mk(q);delete q.mk;q.mood='heart';q.steps.forEach(s=>{s.zone=q.zone;s.chk=()=>false;});SIDEQ.push(q);return q;}
  const OUT=['scuttler','emu','wombat'];
  const TGM=['capy_mushroom','leaf_boar','honeybee'];
  def({id:'st_tin',ch:3,lv:5,zone:'bsalt',title:'Ch 3 · Friends at the Bar: The Lunch Tin',giver:'Wally',coins:120,keep:null,
    desc:'Wally, the shy koala who sits at the end of the pub bar, lost his lunch tin on the Salt Lake road and is too scared to go back for it. Calm the Sand-Scuttlers until the tin turns up and bring it back. (Recommended Lv 5-8.)',
    outro:'Wally shares his lunch with Kip: a lamington the size of a brick. A friend at the bar is a friend for the road.',
    mk:q=>[T('Talk to Wally on the Salt Lake road',()=>at('wally')),
      K(q.id,1,'Calm Sand-Scuttlers on the salt flat',6,'scuttler'),
      G(q.id,2,'Find the lunch tin in the salt crust',1,()=>{const c=cx('bsalt');return[[c-4,10]];},'\u{1F96B} Pick up the lunch tin','Dented, dusty and still warm. It smells of lamington.'),
      T('Give Wally his lunch tin',()=>at('wally'))]});
  def({id:'st_guardian',ch:4,lv:7,zone:'bsalt',title:'Ch 4 · The Salt Lake Guardian',giver:'Skipper Flo',coins:400,keep:'Frost Shard (salt)',after:'st_tin',
    desc:'The Land Yacht Club cannot sail: something big has dug in at the far edge of the lake and the small animals are hiding on the course. Clear the course, follow the scrape marks and face the Platycrab. (Recommended Lv 7-10.)',
    outro:'A splinter of blue ice falls out of the Platycrab\u2019s shell and does not melt on the hot salt. It points north-east.',
    mk:q=>[T('Talk to Skipper Flo at the Land Yacht Club',()=>at('skipper')),
      K(q.id,1,'Calm Sand-Scuttlers on the course',8,'scuttler'),
      K(q.id,2,'Calm Scrub-Emus on the course',5,'emu'),
      G(q.id,3,'Follow the scrape marks to the lake edge',3,()=>{const c=cx('bsalt');return[[c+12,2],[c+26,-8],[c+36,-18]];},'\u{1F43E} Follow the scrape marks','Deep furrows in the salt, and a cold draught from further on.'),
      K(q.id,4,'Defeat the Coral-Shell Platycrab',1,'platycrab'),
      T('Tell Skipper Flo the course is clear',()=>at('skipper'))]});
  def({id:'st_weaver',ch:5,lv:26,zone:'tgorge',title:'Ch 5 · The Bridge Weaver',giver:'Tamsin',coins:700,keep:'Frost Shard (silk)',
    desc:'Tamsin keeps the ropes of the Valley Bridge. Something is spinning silk across the gorge, anchoring it to the posts, and the bridge is humming in the wind. Calm the gorge, cut four silk anchors and face the Queen Weaver. (Recommended Lv 26-28.)',
    outro:'The Queen Weaver folds her legs and sinks into the gorge. In the last strand of silk hangs a sliver of ice that never drips. North, again.',
    mk:q=>[T('Talk to Tamsin at the south end of the bridge',()=>at('tamsin')),
      K(q.id,1,'Calm the monsters round the bridge',12,TGM),
      G(q.id,2,'Cut the silk anchors',4,()=>{const c=cx('tgorge');return[[c-14,30],[c+18,28],[c-20,16],[c+22,14]];},'\u2702\uFE0F Cut a silk anchor','The silk snaps with a twang and the bridge stops humming a little.'),
      K(q.id,3,'Defeat Queen Weaver',1,'weaver_spider'),
      T('Tell Tamsin the bridge is quiet',()=>at('tamsin'))]});
  def({id:'st_plains',ch:6,lv:32,zone:'bflow',title:'Ch 6 · Plains Hunt',giver:'Banksia',coins:900,keep:'Frost Shard (thorn)',
    desc:'After the Valley Bridge, the cold splinters keep turning up further north-east. Banksia, who keeps the Bush Honey stall on the Wildflower Plains, says the animals will not settle and a long-legged bird is stamping out her daisies. Calm the plains, set honey bait and face the Thorny-Strider. (Recommended Lv 32-41.)',
    outro:'Among the thorns the Thorny-Strider left behind lies a sliver of blue ice that does not melt in the sun. It points north.',
    mk:q=>[T('Talk to Banksia at the Bush Honey stall',()=>at('banksia')),
      K(q.id,1,'Calm restless animals on the plains',10,OUT),
      G(q.id,2,'Set honey bait pots in the daisy fields',3,()=>{const c=cx('bflow');return[[c+10,-20],[c-30,10],[c+20,18]];},'\u{1F36F} Set a honey bait pot','The pot hums with bees. Something big is watching from the far side.'),
      K(q.id,3,'Defeat the Spinifex Thorny-Strider',1,'thorny_strider'),
      T('Show Banksia what the Strider dropped',()=>at('banksia'))]});
  def({id:'st_digs',ch:7,lv:42,zone:'bdig',title:'Ch 7 · Diggings Danger',giver:'Rusty',coins:1200,keep:'Frost Shard (ember)',after:'st_plains',
    desc:'Rusty, the last miner at the Old Diggings, hears cold wind coming up the shafts in the middle of summer. Calm the animals round the hut, check the four shafts, and find what is breathing frost down there. (Recommended Lv 42-44.)',
    outro:'The Goanna-Fiend\u2019s ember spit dies away to a cold blue glow. Where it fell: a second shard, frost on the outside, warm in the middle.',
    mk:q=>[T('Talk to Rusty at the Miner\u2019s Hut',()=>at('rusty')),
      K(q.id,1,'Calm the animals round the diggings',12,OUT),
      G(q.id,2,'Check the cold shafts',4,()=>{const c=cx('bdig');return[[c-18,-10],[c+6,-20],[c+22,4],[c-8,14]].map(p=>[p[0]+2.4,p[1]+2]);},'\u2744\uFE0F Listen at the shaft','A cold breath comes up the shaft. Frost on the windlass rope, in December.'),
      K(q.id,3,'Defeat the Ironbark Goanna-Brute',1,'goanna'),
      K(q.id,4,'Defeat the Ironbark Goanna-Fiend',1,'goanna_fiend'),
      T('Tell Rusty the shafts are quiet',()=>at('rusty'))]});
  def({id:'st_gale',ch:0,lv:38,zone:'fleigh',title:'Coast · Wind on the Water',giver:'Breaker',coins:1300,keep:'Gale Pearl (cold)',
    desc:'Breaker, captain of the Leighton surf club, says the sea wind has turned icy and the beach is full of animals that should be inland. Calm the beach, gather the gale feathers and meet what rides the wind in the north dunes. (Recommended Lv 38-44.)',
    outro:'The Galecrest Ray sinks back into the swell. On the sand: a pearl, cold as a morning swim, and it rolls north every time Kip sets it down.',
    mk:q=>[T('Talk to Breaker by the surf club',()=>at('breaker')),
      K(q.id,1,'Calm the animals on the beach',10,OUT),
      G(q.id,2,'Gather gale feathers along the dunes',3,()=>{const c=cx('fleigh');return[[c+14,8],[c-4,-2],[c+20,-8]];},'\u{1FAB6} Pick up a gale feather','A long grey feather, rimed with frost.'),
      K(q.id,3,'Defeat the Galecrest Ray in the north dunes',1,'galecrest'),
      T('Bring the pearl to Breaker',()=>at('breaker'))]});
  def({id:'st_coral',ch:0,lv:44,zone:'fsouth',title:'Coast · The Coral Crown',giver:'Marina',coins:1600,keep:'Coral Crown shard',after:'st_gale',
    desc:'Marina dives the reef off South Beach and the coral has gone pale with cold. Calm the beach, bring her pieces of the frozen reef and stand up to the Coral Regent east of the entrance. (Recommended Lv 44-50.)',
    outro:'The Coral Regent lowers its crown and slips away. One point of the crown stays behind, frozen solid, glowing faintly blue. North, again.',
    mk:q=>[T('Talk to Marina by the lifeguard tower',()=>at('marina')),
      K(q.id,1,'Calm the animals on South Beach',12,OUT),
      G(q.id,2,'Bring up pieces of frozen coral',4,()=>{const c=cx('fsouth');return[[c-14,-6],[c-18,-18],[c-10,-26],[c-22,4]];},'\u{1FAB8} Pick up frozen coral','Pale coral, cold enough to sting.'),
      K(q.id,3,'Defeat the Coral Regent',1,'regent'),
      T('Give Marina the crown point',()=>at('marina'))]});
  def({id:'st_hero',ch:8,lv:46,zone:'fernpub',title:'Ch 8 · Guild Hero',giver:'Moss',coins:2000,keep:null,after:['st_digs'],final:true,
    desc:'The keepsakes from the four great hunts, and every one of them points the same way. Beat all four great bosses (Platycrab, Queen Weaver, Thorny-Strider, Goanna-Fiend), then take them to Moss at the Adventurer Pub. (Recommended Lv 46.)',
    outro:'Moss lays the four keepsakes on the bar. Turned any way you like, they swing back to point north, at the mountains. Moss pours Kip a coffee, and for the first time this season it is not bitter. \u201CWhatever is waking up there, Guild Hero, it\u2019s the reason. The road north opens soon.\u201D',
    mk:q=>[T('Take the four keepsakes to Moss at the Adventurer Pub',()=>mossAt())]});
  function mossAt(){try{const T0=buildTargets0().find(t=>/Moss/.test(t.label||'')&&zone()==='fernpub');if(T0)return[T0.x,T0.z];}catch(e){}return null;}
  /* Tonic tutorial (Paul, 20 Dec 2026: 'มีคำแนะนำในเควสเกมถึงวิธีการใช้และตั้งค่า tonic ใน hotbar'): Juniper in the pub, open to every battle player */
  def({id:'st_tonic',ch:0,lv:1,zone:'fernpub',title:'Juniper’s Tonics',giver:'Juniper',coins:30,keep:null,tut:true,
    desc:'Juniper the apothecary at the Adventurer Pub shows how tonics work: where they sit on the hotbar, how to drink one, and how Kip drinks one by himself when his health runs low.',
    outro:'Juniper tucks two Health Tonics into Kip’s bag. “On the house. Next ones are fifteen coins.”',
    mk:q=>[T('Talk to Juniper at the tonic counter in the Adventurer Pub',()=>junAt()),
      {get l(){return 'Drink a tonic in a fight: key 5 or 6, or tap it on the hotbar ('+Math.min(1,kc('st_tonic',1))+'/1)';},tonic:true},
      T('Tell Juniper how it went',()=>junAt())]});
  function junAt(){try{const t=_bt().find(t=>/Juniper/.test(t.label||''));if(t)return[t.x,t.z];}catch(e){}return null;}
  window.__ADVS_TONIC=function(){try{if(step('st_tonic')===1){A().c['st_tonic:1']=1;toast('✔ You drank a tonic',2.4);adv('st_tonic',[]);}}catch(e){}};
  const battleOk=()=>{try{return running&&!VISIT&&(isGM()||(typeof brewAllowed==='function'&&brewAllowed()));}catch(e){return false;}};
  ADVS.battleOk=battleOk;
  const opened=q=>{if(!q.after)return true;return [].concat(q.after).every(done);};
  ADVS.step=step;ADVS.done=done;ADVS.opened=opened;
  function finish(q,L){const a=A();const pay=rw(q.coins);S.coins+=pay;if(q.keep)a.keep[q.id]=q.keep;
    L.push({who:'\u{1F49B} '+q.title+' complete',text:'+'+pay+' coins. '+q.outro});
    if(q.keep)L.push({who:'\u{1F9CA} Keepsake',text:q.keep+' added to your keepsakes.'});
    if(q.tut){let ok2=false;try{ok2=!!(window.__BREWTONIC&&window.__BREWTONIC('health',2));}catch(e){}if(!ok2){S.fernRun=S.fernRun||{lv:1,xp:0,bag:[0,0,0,0],campaign:{}};S.fernRun.tonics=S.fernRun.tonics||{health:2,stamina:2};S.fernRun.tonics.health=(S.fernRun.tonics.health||0)+2;}L.push({who:'🧪 Gift',text:'+2 Health Tonics.'});}
    if(q.final){a.hero=Date.now();L.push({who:'\u{1F3C5} Title',text:'Guild Hero. The road north (Frost Pines and Columbus Town) opens in a coming update.'});}
    try{const x=window.__QXP&&__QXP.grant(q.id);if(x)L.push({who:'\u2728 Battle XP',text:'+'+x+' XP for '+q.title+'.'});}catch(e){}
    if(S.track==='sq_'+q.id)S.track=null;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();if(i>=q.steps.length)finish(q,L);
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  ADVS.adv=adv;
  function bump(id,idx,n){const a=A();a.c[id+':'+idx]=Math.min(n,(a.c[id+':'+idx]||0)+1);if(a.c[id+':'+idx]>=n){toast('\u2714 '+QS[id].steps[idx].l.replace(/ \(\d+\/\d+\)$/,''),3);adv(id,[]);}else{try{save();}catch(e){}toast(QS[id].steps[idx].l,1.8);}}
  /* Ch 8 needs the four great bosses beaten (Paul, 20 Dec 2026: 'เพิ่มเงื่อนไขปราบบอสครบ 4 ตัวให้ Ch 8'): from the server's boss_kills (qc_battle_me via part 188-cards) or a kill seen here */
  const BOSS4=[['platycrab','Platycrab','Salt Lake','bsalt'],['weaver_spider','Queen Weaver','Valley Bridge','tgorge'],['thorny_strider','Thorny-Strider','Wildflower Plains','bflow'],['goanna_fiend','Goanna-Fiend','Old Diggings','bdig']];
  function bossMiss(){const a=A();a.bk=a.bk||{};let bk={};try{bk=(window.__CARDS&&__CARDS.me&&__CARDS.me.boss_kills)||{};}catch(e){}return BOSS4.filter(b=>!(a.bk[b[0]]||(+bk[b[0]]||0)>0));}
  ADVS.bossMiss=bossMiss;
  ADVS.kill=function(sp,map){try{if(BOSS4.some(b=>b[0]===sp)){const a=A();a.bk=a.bk||{};a.bk[sp]=1;}}catch(e){}if(!ok())return;for(const id in QS){const q=QS[id],i=step(id),s=q.steps[i];if(i===0||!s||!s.kill||q.zone!==map)continue;if(![].concat(s.kill.what).includes(sp))continue;bump(id,i,s.kill.n);}};
  /* the battle scene calls __JOBQ.kill after every counted kill: pass it on */
  (function hook(n){const J=window.__JOBQ;if(J&&J.kill&&!J.kill.__advs){const k0=J.kill;J.kill=function(){try{ADVS.kill.apply(null,arguments);}catch(e){}return k0.apply(this,arguments);};J.kill.__advs=1;return;}
    if(J&&!J.kill){J.kill=function(){try{ADVS.kill.apply(null,arguments);}catch(e){}};J.kill.__advs=1;return;}
    if(!J){window.__JOBQ={kill:function(){try{ADVS.kill.apply(null,arguments);}catch(e){}}};window.__JOBQ.kill.__advs=1;return;}
    if((n||0)<20)setTimeout(()=>hook((n||0)+1),1000);})(0);
  /* ---------------- talking ---------------- */
  const LINES={
    st_tin:{who:'Wally',ask:[{who:'Wally',text:'Oh. H-hello. You\u2019re the one with the guild badge. I\u2026 I lost my lunch tin on the Salt Lake road and there are scuttlers everywhere.'},{who:'Wally',text:'Would you mind? Calm the scuttlers, and when the tin turns up, bring it back. It has a lamington in it. It\u2019s my favourite.'}],
      wait:'Six scuttlers calmed, then look for a dented tin in the salt. Thank you, thank you.',
      back:[{who:'Wally',text:'My tin! You found it! Here, have half the lamington. I\u2019ll sit with you at the bar any time.'}]},
    st_guardian:{who:'Skipper Flo',ask:[{who:'Skipper Flo',text:'Ahoy, guild badge! The yachts have been parked three days. Something big dug in at the far edge of the lake and now every critter on the course is hiding.'},{who:'Skipper Flo',text:'Calm the scuttlers and emus, follow the scrape marks to the edge, and have a word with the shell-backed fellow. Dodge the claw sweep, strike when it slams.'}],
      wait:'Eight scuttlers, five emus, three scrape marks, then the big crab. Sails up when you\u2019re done.',
      back:[{who:'Skipper Flo',text:'Look at the course! Not a critter in sight. And that splinter of ice, cold on a hot day. Take it to the guild.'}]},
    st_weaver:{who:'Tamsin',ask:[{who:'Tamsin',text:'You\u2019re from the guild? Thank goodness. Silk, all across the bridge. Anchored to every post, and something big is reeling it in from the middle.'},{who:'Tamsin',text:'Calm the monsters round the bridge, cut four of the silk anchors so the deck stops humming, and then face her. Queen Weaver. She webs the deck and drops in from above.'}],
      wait:'Twelve calmed, four anchors cut, then the Queen. Mind the webs on the deck.',
      back:[{who:'Tamsin',text:'The bridge has gone quiet. Quiet as a church. And a strand of silk with ice in it. I wouldn\u2019t touch that. Take it to the guild.'}]},
    st_plains:{who:'Banksia',ask:[{who:'Banksia',text:'Oh, a guild badge! Thank goodness. My bees won\u2019t leave the hives, the emus are sleeping in the honey stall, and something with long legs keeps flattening the daisies.'},{who:'Banksia',text:'Calm ten of the restless ones, put out three of my honey pots, and whatever comes for the honey\u2026 well. That\u2019s your department, love.'}],
      wait:'Ten calmed, three pots set, then the big one. The daisies are counting on you.',
      back:[{who:'Banksia',text:'You did it! And what\u2019s that, a bit of ice? In this heat? Keep it. It gives me the shivers.'}]},
    st_digs:{who:'Rusty',ask:[{who:'Rusty',text:'Guild sent you? Good. Forty years I\u2019ve worked these diggings and I\u2019ve never felt cold air come up a shaft in summer. Till this week.'},{who:'Rusty',text:'Clear the critters off the flat, listen at all four shafts, then go and find what\u2019s down there breathing frost. Mind the big goanna. Mind the bigger one more.'}],
      wait:'Critters first, then the shafts, then the goannas. One at a time, mate.',
      back:[{who:'Rusty',text:'Quiet as a church down there now. That shard\u2019s cold on the outside and warm in the middle. Like a pie from the servo. Take it to the guild.'}]},
    st_gale:{who:'Breaker',ask:[{who:'Breaker',text:'Surf\u2019s up and nobody\u2019s in. Wind came round icy three days ago and the beach is full of scrub animals that should be miles inland.'},{who:'Breaker',text:'Calm ten of them, grab the frosty feathers off the dunes, and have a word with the big ray in the north dunes. Step in the gold circle, dodge sideways when it dives.'}],
      wait:'Ten calmed, three feathers, then the ray. Sideways when it dives!',
      back:[{who:'Breaker',text:'Wind\u2019s back to normal. Look at that pearl rolling north on the bench. Spooky. Guild\u2019ll want that.'}]},
    st_coral:{who:'Marina',ask:[{who:'Marina',text:'The reef has gone pale, Kip. Cold, in the middle of summer. The fish have left and the Coral Regent has come up the beach.'},{who:'Marina',text:'Calm the beach, bring me four pieces of the frozen coral so I can see how deep it goes, then face the Regent. Step out of its Shell Guard and strike between the pulses.'}],
      wait:'Twelve calmed, four pieces of coral, then the Regent. The reef can\u2019t wait long.',
      back:[{who:'Marina',text:'The water\u2019s warming already. That crown point is the coldest thing I\u2019ve ever held. North, like the others? Then that\u2019s where the trouble lives.'}]},
    st_tonic:{who:'Juniper',ask:[{who:'Juniper',text:'Tonics, love. Red heals 40 health or a third of your health, whichever is more. Blue gives back stamina for your skills.'},
      {who:'Juniper',text:'In a fight they sit on the hotbar at the bottom of the screen. Press 5 or 6, or tap the bottle. Any tonic you carry goes onto an empty slot by itself.'},
      {who:'Juniper',text:'Tap an empty slot to put a tonic there, press and hold a slot to empty it. And open your Battle Journal, Auto Combat: Auto tonic drinks a red one for you when your health drops low. 35% is a good start.'},
      {who:'Juniper',text:'Go on, try one in your next fight, then come and tell me.'}],
      wait:'Drink one in a fight: 5 or 6, or tap the bottle on the hotbar.',
      back:[{who:'Juniper',text:'There, easy. And remember Auto tonic when a boss starts throwing circles about.'}]},
    st_hero:{who:'Moss',ask:[],wait:'',back:[{who:'Moss',text:'Let\u2019s see them, then. Salt, silk, thorn, ember. Lay them on the bar.'}]}};
  function talk(id){const q=QS[id],s=step(id),L=LINES[id],who=L.who;
    if(s>=q.steps.length){say1(who,{st_tin:'The lamington was delicious. Thank you again.',st_guardian:'The yachts are sailing again. Fair winds, Kip.',st_weaver:'The bridge is humming a happy tune now.',st_plains:'The daisies are standing up again. Come back for honey any time.',st_digs:'The shafts are quiet. I can hear myself think.',st_gale:'Best swell all season. Thanks, Kip.',st_coral:'The reef is coming back. Slowly.',st_hero:'Guild Hero. The road north opens soon. Stay ready.',st_tonic:'Red for health, blue for stamina. Fifteen and twelve coins, love.'}[id]);return;}
    if(!opened(q)){say1(who,{st_guardian:'Help Wally find his lunch tin first, Kip. Then come to the club.',st_digs:'Help Banksia on the Wildflower Plains first, Kip. Then come back to the diggings.',st_coral:'Breaker at Leighton Beach needs a hand first. Then come back.',st_hero:'Finish the Plains and the Diggings first, Kip. Then bring me what the bosses left behind.'}[id]||'Not yet, Kip.');return;}
    if(s===0&&kLv()<q.lv){say1(who,'Come back at about level '+q.lv+', Kip. This one needs steadier paws. (Your level: '+kLv()+'.)');return;}
    if(q.final&&s===0){const m=bossMiss();if(m.length){say([{who,text:'The keepsakes are only half the story, Kip. A Guild Hero has stood up to all four great bosses. Come back when you have beaten these:'},{who,text:m.map(b=>'⚔️ '+b[1]+' · '+b[2]).join('\n')}]);return;}}
    if(q.final){if(s===0){S.sq=S.sq||{};adv(id,L.back);}return;}
    if(s===0){adv(id,L.ask);return;}
    if(s===q.steps.length-1){adv(id,L.back);return;}
    say1(who,L.wait);}
  ADVS.talk=talk;
  function pick(id,idx,i){const a=A(),key=id+':'+idx;a.g[key]=a.g[key]||[];if(a.g[key].includes(i))return;a.g[key].push(i);const s=QS[id].steps[idx];
    toast(s.gather.msg,2.4);if(a.g[key].length>=s.gather.n){toast('\u2714 '+s.l.replace(/ \(\d+\/\d+\)$/,''),3);adv(id,[]);}else{try{save();}catch(e){}}}
  /* ---------------- tap points ---------------- */
  const QOF={wally:'st_tin',skipper:'st_guardian',tamsin:'st_weaver',banksia:'st_plains',rusty:'st_digs',breaker:'st_gale',marina:'st_coral'};
  let _bt=buildTargets;function buildTargets0(){return _bt();}
  buildTargets=function(){const TT=_bt.apply(this,arguments);try{const z=zone();
      if(z==='fernpub'&&battleOk()&&!done('st_tonic')){const j=TT.find(t=>/Juniper/.test(t.label||''));if(j){const s0=step('st_tonic');TT.push({x:j.x+1.6,z:j.z+.8,r:1.5,label:(s0===1?'💬 ':'❗ ')+'Juniper · how tonics work',act:()=>talk('st_tonic')});}}
      if(!ok())return TT;
      for(const id in NPC){const n=NPC[id];if(n.k!==z||!n.C)continue;const qid=QOF[id],q=QS[qid],s=step(qid),L=q.steps.length;
        const fresh=s===0&&opened(q)&&kLv()>=q.lv,back=s===L-1;TT.push({x:n.x,z:n.z+1.1,r:1.7,label:(fresh?'\u2757 ':back?'\u2705 ':s>=L?'':'\u{1F4AC} ')+'Talk to '+n.name,act:()=>talk(qid)});}
      for(const qid in QS){const q=QS[qid];if(q.zone!==z)continue;const i=step(qid),s=q.steps[i];if(i===0||!s||!s.gather)continue;
        spots(qid,i,s.gather.wants).forEach((p,j)=>{if(got(qid,i).includes(j))return;TT.push({x:p[0],z:p[1],r:1.7,label:s.gather.verb,act:()=>pick(qid,i,j)});});}
      if(z==='fernpub'){const m=TT.find(t=>/Moss/.test(t.label||''));if(m){const h=QS.st_hero,ready=opened(h)&&!done('st_hero');
        TT.push({x:m.x-2.2,z:m.z,r:1.6,label:(ready?'\u2757 ':'')+'\u{1F4DC} Moss \u00B7 the Bitter Season',act:()=>{if(done('st_hero')||ready)talk('st_hero');else storyBoard();}});}}
    }catch(e){console.warn('advs targets',e);}return TT;};
  function storyBoard(){const L=[];for(const id in QS){const q=QS[id];if(q.final||q.tut)continue;const st=done(id)?'\u2714 done':step(id)>0?'in progress':!opened(q)?'\u{1F512} later':kLv()<q.lv?'from Lv '+q.lv:'\u2757 ready';
      L.push({who:'Moss',text:q.title+' \u00B7 '+q.giver+', '+MAPN[q.zone]+' \u00B7 '+st});}
    L.push({who:'Moss',text:'Bring me what the four of them leave behind, and we\u2019ll talk about where the cold is coming from.'});say(L);}
  ADVS.board=storyBoard;
  /* Take me there: the step's map by the battle line's own way in, then the spot */
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const i=step(id),s=q.steps[i];if(!s)return null;const z=zone();
    if(z===q.zone){if(s.gather&&i>0){const g=got(id,i);const p=spots(id,i,s.gather.wants).find((p,j)=>!g.includes(j));return p?{x:p[0],z:p[1],label:s.l}:null;}
      if(s.kill&&i>0){const Kk=TRIPS[q.zone]&&TRIPS[q.zone].K;let P=null;try{const H=window.shoreHuntsPub||null;}catch(e){}return Kk&&Kk.x1!=null?{x:(Kk.x1+Kk.x2)/2,z:(Kk.z1+Kk.z2)/2,label:s.l}:null;}
      const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;}
    try{const P=bwNext(q.zone);if(P)return P;}catch(e){}
    try{const r=window.__TIMBER&&__TIMBER.routeTo&&__TIMBER.routeTo(q.zone);if(r)return r;}catch(e){}return null;};
  const _sq=sqQuests;sqQuests=function(){return _sq().filter(r=>{const id=String(r.id).replace(/^sq_/,'');return !QS[id]||(id==='st_tonic'?battleOk()&&step(id)>0:ok()&&(step(id)>0||opened(QS[id])));}).map(r=>{const id=String(r.id).replace(/^sq_/,'');if(QS[id])r.giver=QS[id].giver+' \u00B7 '+MAPN[QS[id].zone];return r;});};
  /* Ch 3-8 as one Main-tab quest (Paul, 21 Dec 2026: 'ไม่มีใน main quest นะ'): the chapters sat only in the Side list */
  const CHORD=['st_tin','st_guardian','st_weaver','st_plains','st_digs','st_hero'];
  const chNext=()=>CHORD.find(id=>QS[id]&&!done(id))||null;
  const shown=()=>{try{return !VISIT&&(isGM()||(typeof AUTH!=='undefined'&&AUTH.user&&typeof FERN!=='undefined'&&AUTH.user===FERN.brewAccount)||/[?&#]advstory\b/.test(location.search+location.hash));}catch(e){return false;}};/* the log lists them for the battle account even while ok() waits (token, ride, transit) */
  const _QM=QUESTS;QUESTS=function(){const L=_QM.apply(this,arguments);if(!shown())return L;
    try{const steps=[],nx=chNext(),lv=kLv();
      CHORD.forEach((id,i)=>{const q=QS[id];if(!q)return;steps.push(['Ch '+(i+3)+' · Lv '+q.lv+' · '+q.title.replace(/^Ch \d+ · /,'')+' · '+q.giver+', '+MAPN[q.zone],done(id)]);
        if(id===nx){const k=step(id),st=q.steps[k];if(k===0&&lv<q.lv)steps.push(['   ↳ Reach Lv '+q.lv+' first (now Lv '+lv+')',false]);else if(k===0&&!opened(q))steps.push(['   ↳ Finish the chapter before first',false]);else if(st)steps.push(['   ↳ '+st.l,false]);}});
      const q0=nx&&QS[nx];
      L.push({id:'story_chapters',title:'\u2694\uFE0F Adventurer \u00B7 '+(q0?'Ch '+(CHORD.indexOf(nx)+3)+'/8: '+q0.title.replace(/^Ch \d+ \u00B7 /,'').replace(/^Friends at the Bar: /,''):'Chapters 3-8 complete'),giver:'Moss \u00B7 Adventurer Pub',
        desc:'Chapters 3 to 8 of the guild story, each tied to Kip\u2019s level: Lunch Tin (Lv 5), Salt Lake Guardian (Lv 7), Bridge Weaver (Lv 26), Plains Hunt (Lv 32), Diggings Danger (Lv 42), Guild Hero (Lv 46). Your level now: Lv '+lv+'.',steps,open:true});
    }catch(e){}return L;};
  const _tt3=trackTarget;trackTarget=function(id){if(id!=='story_chapters')return _tt3.apply(this,arguments);if(!ok())return null;
    const nx=chNext();if(!nx)return null;try{return sqTarget(nx);}catch(e){return null;}};
  const _sq3=sqQuests;sqQuests=function(){if(!shown())return _sq3();return _sq3().filter(r=>!CHORD.includes(String(r.id).replace(/^sq_/,'')));};
  setInterval(()=>{try{if(S&&/^sq_st_(tin|guardian|weaver|plains|digs|hero)$/.test(S.track||''))S.track='story_chapters';}catch(e){}},2000);
  /* the story maps open for anyone on the story (gates of the edge maps) */
  setInterval(()=>{try{if(!ok()||!EDGES.open)return;S.edgeOpen=S.edgeOpen||{};for(const id in QS){const q=QS[id];if(q.zone==='fernpub')continue;if((step(id)>0||opened(q)&&kLv()>=q.lv)&&!S.edgeOpen[q.zone])EDGES.open(q.zone);}}catch(e){}},3000);
  ADVS.ok=ok;ADVS.A=A;ADVS.spots=spots;ADVS.QA={to:(k,lx,lz)=>{try{tripEnsure(k);}catch(e){}const x=(TRIPS[k].x1+TRIPS[k].x2)/2+lx;player.x=x;player.z=lz;try{player.mesh.position.set(x,groundY(x,lz),lz);}catch(e){}updateCamera(0,true);}};
}catch(e){console.error('advstory',e);}})();
