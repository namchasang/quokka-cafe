// ----- Daily hunts for adventurers (Paul, 20 Dec 2026: 'ถ้าเลือกสาย ต่อสู้หรืออยู่ map ต่อสู้ในตอน login ให้ใช้ daily quest เป็นสำหรับต่อสู้ (ทำเควสสุ่มเพิ่ม)') -----
// Once per real day (at login, or when a new day rolls while playing) the day's three tasks (S.dtasks, parts 042/043) are
// swapped for three random hunting tasks when the battle is open to this account (brewAllowed) and Kip either took the
// Adventurer path (S.ng.path 'battle', or an older save that started BW01) or is / last saved in a hunting map.
// S.dt.kind = 'battle' | 'cozy' (decided once a day; never swaps a day whose café tasks already have progress).
// Kills come from the battle's existing hook (scene.js gain() -> __JOBQ.kill), wrapped here. Same pay as the café tasks:
// 15 coins each + 20 when all three are done. ?nodailyhunt = off. QA: __DAILYHUNT.
(function(){
  if(/[?&#]nodailyhunt\b/.test(location.search+location.hash))return;
  const MAPN={fleigh:'Leighton Beach',fsouth:'South Beach',tlow:'Mill Lake',sjar:'Jarrah Forest',tgorge:'Valley Bridge',bsalt:'Salt Lake',bflow:'Wildflower Plains',bdig:'Old Diggings',outpost:'Brick Outpost',fernpub:'Adventurer Pub'};
  const lv=()=>Math.max(1,S.fernRun?.lv||1);
  const huntable=z=>z&&z!=='fernpub'&&battleZones.has(z);
  // the day's hunting map: one Kip has fought in before, else Valley Bridge (the story's first hunt)
  const pickMap=()=>{const seen=Object.keys(S.bmaps||{}).filter(huntable);if(seen.length)return seen[Math.floor(Math.random()*seen.length)];
    return huntable('tgorge')?'tgorge':(BZ_FIRST.find(huntable)||'tgorge');};
  const B={b_kill:['Defeat 10 monsters',10],b_kill20:['Defeat 20 monsters',20],b_lv:['Defeat 5 monsters near your level',5],
    b_maps:['Fight in 2 different hunting maps',2,()=>((S.dt&&S.dt.bm)||[]).length],b_streak:['Defeat 3 monsters within 1 minute',1],
    b_pub:['Visit the Adventurer Pub',1]};
  Object.assign(DTASK,B);
  Object.defineProperty(DTASK,'b_hunt',{configurable:true,enumerable:true,get:()=>['Hunt 6 monsters at '+(MAPN[S.dt&&S.dt.bmap]||'Valley Bridge'),6]});
  const pick3=()=>{const P=['b_kill','b_kill20','b_lv','b_maps','b_hunt','b_streak'];if(window.__FERN?.live||window.__FERN?.on)P.push('b_pub');const p=[];
    while(p.length<3){const k=P[Math.floor(Math.random()*P.length)];if(p.includes(k))continue;if((k==='b_kill'&&p.includes('b_kill20'))||(k==='b_kill20'&&p.includes('b_kill')))continue;p.push(k);}return p;};
  const isB=()=>!!(S&&S.dt&&S.dt.kind==='battle');
  const battlePlayer=()=>{const z=zoneOf(player.x);
    return S.ng?.path==='battle'||(!S.ng?.path&&BW01.stage()>=1)||battleZones.has(z)||battleZones.has(S.lz)||S.lz==='fern';};
  const cozyProgress=()=>{try{return Object.keys(S.dtDone||{}).length>0||(S.dtasks||[]).some(k=>!/^b_/.test(k)&&dtVal(k)>0);}catch(e){return false;}};
  function make(){S.dtasks=pick3();S.dtDone={};S.dt.kind='battle';S.dt.bmap=pickMap();S.dt.bm=[];
    ['b_kill','b_kill20','b_lv','b_hunt','b_streak','b_pub'].forEach(k=>delete S.dt[k]);try{save();}catch(e){}}
  function check(){if(!isB()||VISIT)return;S.dtDone=S.dtDone||{};(S.dtasks||[]).forEach(k=>{if(!DTASK[k]||S.dtDone[k]||dtVal(k)<DTASK[k][1])return;
    S.dtDone[k]=1;S.coins+=15;toast('Daily hunt done: '+DTASK[k][0]+' · +15',3);
    if(S.dtasks.every(q=>S.dtDone[q])){S.coins+=20;setTimeout(()=>toast('All daily hunts done! Bonus +20',3),1800);}});try{save();}catch(e){}}
  // decide once a day; at login wait for the sign-in (brewAllowed) up to 20 s, then call it cozy
  let runT=0,told=0;
  setInterval(()=>{try{
    if(!running||VISIT||!S||!S.dt||S.dt.rday!==RDAY()){runT=0;return;}if(!runT)runT=Date.now();
    if(S.dt.kind){if(S.dt.kind==='battle'&&zoneOf(player.x)==='fernpub'&&!S.dt.b_pub){S.dt.b_pub=1;check();}return;}
    if(transit)return;
    if(brewAllowed()&&battlePlayer()&&!cozyProgress()){make();if(told!==RDAY()){told=RDAY();toast('⚔️ Today’s tasks are hunts from the guild board. See Quests → Daily.',4);}return;}
    if(Date.now()-runT>20000)S.dt.kind='cozy';
  }catch(e){}},1000);
  // kills from the battle (scene.js gain() -> __JOBQ.kill(species, map, level))
  const times=[];
  function kill(sp,map,l){if(!S)return;S.bmaps=S.bmaps||{};if(map)S.bmaps[map]=1;if(!isB()||S.dt.rday!==RDAY())return;const d=S.dt;
    d.b_kill=(d.b_kill||0)+1;d.b_kill20=(d.b_kill20||0)+1;if((l||0)>=lv()-2)d.b_lv=(d.b_lv||0)+1;
    d.bm=d.bm||[];if(map&&!d.bm.includes(map))d.bm.push(map);if(map&&map===d.bmap)d.b_hunt=(d.b_hunt||0)+1;
    const now=Date.now();times.push(now);while(times.length&&now-times[0]>60000)times.shift();if(times.length>=3)d.b_streak=1;check();}
  const J=window.__JOBQ;if(J&&J.kill){const k0=J.kill;J.kill=function(sp,map,l){try{kill(sp,map,l);}catch(e){}return k0.apply(this,arguments);};}
  else window.__JOBQ={kill:(sp,map,l)=>{try{kill(sp,map,l);}catch(e){}}};
  // the quest log: guild board wording, open without the café's 'daily' unlock
  const _q=QUESTS;QUESTS=function(){const L=_q.apply(this,arguments);try{if(isB()){const q=L.find(x=>x&&x.id==='daily');if(q){q.title='⚔️ Today’s hunts';q.giver='Guild board · Adventurer Pub';
    q.desc='Three hunting tasks every day for adventurers. Each pays 15 coins, and finishing all three pays a 20 coin bonus. New hunts every morning.';q.open=!!(S.dtasks&&S.dtasks.length);}}}catch(e){}return L;};
  // Track / Take me there: the day's hunting map (or the pub), walked the real way (bw targets go through brewTravel)
  const _tt=trackTarget;trackTarget=function(id){if(id!=='daily'||!isB())return _tt.apply(this,arguments);
    const k=(S.dtasks||[]).find(q=>!(S.dtDone&&S.dtDone[q]));if(!k)return null;const here=zoneOf(player.x);
    const zone=k==='b_pub'?'fernpub':k==='b_hunt'?S.dt.bmap:(huntable(here)?here:S.dt.bmap);
    try{return monAim({zone,x:0,z:0,label:(MAPN[zone]||'Hunt')+' · daily hunt',bw:true,mon:zone!=='fernpub'});}catch(e){return null;}};
  window.__DAILYHUNT={make,check,kill,isB,battlePlayer,pickMap,force:()=>{S.dt.kind=null;delete S.dt.kind;}};
})();
