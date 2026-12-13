// ---------- World registry (Paul, 13 Dec 2026: 'เขียน manifest และ world-registry'): one list of every map module ----------
// Each map is a module with its own manifest: id, zone, kind (town | station | submap | stop), names, tier (free | perth_pass),
// status (planned | lab | live), the engines it is built with, its gates (the only links between modules) and its scene art.
// This part only DESCRIBES the world: it reads lock state from the systems that already own it (Perth Pass, freoUnlocked,
// rail2 townLock, story flags) and changes nothing in play. The world map, station pickers, minimap and Take me there can
// move over to reading WREG one by one. New map = add a manifest here (status 'lab' first, 'live' after Paul's OK).
// QA: window.__WORLD.check() lists anything in the registry that does not match the game (zones, stations, hub stops).
const WREG={on:!/[?&#]noworldreg\b/.test(location.search+location.hash)};window.__WORLD=WREG;
(function(){if(!WREG.on)return;
  const T=(f,d)=>{try{return f();}catch(e){return d;}};
  const pass=()=>T(()=>typeof hasPass!=='function'||hasPass(),true);
  const story=()=>T(()=>S.story||{},{});
  // ---- unlock rules: named, so manifests stay plain data ----
  const RULES={
    always:()=>null,
    farm:()=>T(()=>FARM.on,false)?null:'Quokka Farm is off',
    camp:()=>T(()=>CAMPPARK.on,false)?null:'Serpentine Falls is off',
    freo:()=>T(()=>RAIL2.townLock?RAIL2.townLock('fre'):null,null)||(T(()=>typeof freoUnlocked!=='function'||freoUnlocked(),true)?null:'Fremantle opens later in the story'),
    brick:()=>T(()=>BRICK.on,false)?(T(()=>(story().howto||0)>=1||!!(S.storyIntro&&S.storyIntro['brick:0'])||!!(S.brick&&S.brick.visited),false)?null:'Brick Town opens after Island life'):'Brick Town is off',
    rail2:()=>T(()=>RAIL2.on,false)?null:'Train stations are off',
    soon:id=>(WREG.get(id)||{}).soon||'Opens soon'
  };
  // ---- manifests ----
  // gate kinds: ferry | train | shuttle | road | door | gate (station access gate) | edge (walk off a side: side n/s/e/w). 'to' = module id.
  const M=[
    {id:'island',zone:'island',kind:'town',region:'sea',name:{en:'Rottnest Island',th:'เกาะรอตเนสต์'},tier:'free',status:'live',unlock:'always',
      engines:['islandmap','terrain','foliage','trees','road','props','building','life','waterlife','vehicle','sea','sky'],
      editable:'island-builder',art:'art/scenes/rottnest-jetty-fishing.webp',bgm:'island-cafe',stories:['main','island','howto','garden','hq'],
      gates:[{id:'thomson-jetty',kind:'ferry',label:'Thomson Bay jetty · Gus',to:'r2fre',via:'RAIL2.ferryToStation'},
             {id:'farm-hut',kind:'door',label:'Garden hut',to:'farm',via:'FARM.enter'},
             {id:'marlo-van',kind:'road',label:"Marlo's van",to:'srp',via:'CAMPPARK.enter'}]},
    {id:'farm',zone:'farm',kind:'submap',region:'sea',parent:'island',name:{en:'Quokka Farm',th:'ฟาร์มควอกก้า'},tier:'free',status:'live',unlock:'farm',
      engines:['garden','islandmap','terrain','foliage','trees','life','sea','building'],
      gates:[{id:'farm-gate',kind:'door',label:'Back to Rottnest',to:'island',via:'FARM.leave'}]},
    {id:'srp',zone:'srp',kind:'stop',region:'hills',name:{en:'Serpentine Falls',th:'น้ำตกเซอร์เพนไทน์'},tier:'free',status:'live',unlock:'camp',
      engines:['streams','campkit','trees','life'],art:'art/scenes/serpentine.webp',
      gates:[{id:'camp-van',kind:'road',label:"Marlo's van home",to:'island'}]},
    {id:'freo',zone:'freo',kind:'town',region:'south',name:{en:'Fremantle',th:'ฟรีแมนเทิล'},tier:'perth_pass',status:'live',unlock:'freo',
      engines:['old-town'],art:'art/scenes/freo-street.webp',stories:['freo'],
      gates:[{id:'freo-station-door',kind:'train',label:'Fremantle Station',to:'r2fre',via:'RAIL2.enter'},
             {id:'bshed',kind:'ferry',label:'B-Shed ferry terminal',to:'island',via:"hubGo('ferry','island')"}]},
    {id:'brk',zone:'brk',kind:'town',region:'outback',name:{en:'Brick Town',th:'บริคทาวน์'},tier:'free',status:'live',unlock:'brick',
      engines:['terrain','road','building','props','foliage','trees','life','minekit'],art:'art/scenes/brick-town.webp',stories:['brick'],
      gates:[{id:'brk-station-door',kind:'train',label:'Brick Town Station',to:'r2brk',via:'RAIL2.enter'},
             {id:'brk-outpost',kind:'shuttle',label:'Shuttle to Brick Outpost',to:'outpost',via:'OUTPOST.enter'}]},
    // stations: their own small modules (train-system chat owns them); stations always open, the gate checks the town
    {id:'r2fre',zone:'r2fre',kind:'station',region:'south',station:'fre',name:{en:'Fremantle Station',th:'สถานีฟรีแมนเทิล'},tier:'free',status:'live',unlock:'rail2',
      engines:['stationkit','terrain','road','building','foliage','trees','life','vehicle'],art:'art/scenes/freo-station.webp',lines:['LOOP','BR'],
      gates:[{id:'gate',kind:'gate',label:'Access gate',to:'freo'},{id:'tix',kind:'ferry',label:'Ticket office · ferry',to:'island',via:'__TIX'}]},
    {id:'r2cbd',zone:'r2cbd',kind:'station',region:'city',station:'cbd',name:{en:'Perth Station',th:'สถานีเพิร์ท'},tier:'free',status:'live',unlock:'rail2',
      engines:['stationkit','terrain','road','building','foliage','trees','life','vehicle'],lines:['LOOP'],gates:[{id:'gate',kind:'gate',label:'Access gate',to:'cbd'}]},
    {id:'r2vp',zone:'r2vp',kind:'station',region:'south',station:'vp',name:{en:'Victoria Park Station',th:'สถานีวิกตอเรียพาร์ก'},tier:'free',status:'live',unlock:'rail2',
      engines:['stationkit','terrain','road','building','foliage','trees','life','vehicle'],lines:['LOOP'],gates:[{id:'gate',kind:'gate',label:'Access gate',to:'vp'}]},
    {id:'r2air',zone:'r2air',kind:'station',region:'south',station:'air',name:{en:'Airport Central',th:'สถานีสนามบิน'},tier:'free',status:'live',unlock:'rail2',
      engines:['stationkit','terrain','life','vehicle'],lines:['LOOP'],underground:true,gates:[{id:'gate',kind:'gate',label:'Access gate',to:'air'}]},
    {id:'r2brk',zone:'r2brk',kind:'station',region:'outback',station:'brk',name:{en:'Brick Town Station',th:'สถานีบริคทาวน์'},tier:'free',status:'live',unlock:'rail2',
      engines:['stationkit','terrain','road','building','foliage','trees','life','vehicle'],lines:['BR'],gates:[{id:'gate',kind:'gate',label:'Access gate',to:'brk'}]},
    // next modules (not open to players): status lab = Look Lab exists, planned = not built yet
    {id:'cbd',zone:'cbd',kind:'town',region:'city',name:{en:'Perth CBD',th:'เพิร์ทซีบีดี'},tier:'free',status:'lab',lab:'?cbd3d',soon:'Perth CBD opens soon',stories:['cbd','perth'],
      engines:['islandmap','terrain','trees','sea','old-town'],gates:[{id:'perth-station-door',kind:'train',label:'Perth Station',to:'r2cbd'},{id:'barrack-jetty',kind:'ferry',label:'Barrack St Jetty',to:'island'}]},
    {id:'sp',zone:'sp',kind:'town',region:'city',name:{en:'South Perth',th:'เซาท์เพิร์ท'},tier:'free',status:'lab',lab:'?sp3d',soon:'South Perth opens soon',stories:['sp','hi'],
      engines:['islandmap','terrain','trees','sea','old-town'],gates:[{id:'mends-jetty',kind:'ferry',label:'Mends St Jetty',to:'island'}]},
    {id:'vp',zone:'vp',kind:'town',region:'south',name:{en:'Victoria Park',th:'วิกตอเรียพาร์ก'},tier:'perth_pass',status:'planned',soon:'Victoria Park opens soon',stories:['vp'],
      gates:[{id:'vp-station-door',kind:'train',label:'Victoria Park Station',to:'r2vp'}]},
    {id:'air',zone:'air',kind:'town',region:'south',name:{en:'Perth Airport',th:'สนามบินเพิร์ท'},tier:'free',status:'planned',soon:'Perth Airport opens soon',stories:['air'],
      gates:[{id:'air-station-door',kind:'train',label:'Airport Central',to:'r2air'}]},
    {id:'outpost',zone:'outpost',kind:'town',region:'outback',name:{en:'Brick Outpost',th:'ท่าเรือบริคเอาท์โพสต์'},tier:'free',status:T(()=>OUTPOST.live?'live':'lab','planned'),lab:'?outpost',soon:'Brick Outpost is coming soon',
      engines:['islandmap','terrain','foliage','trees','life','sea','building','stationkit','vehicle','minekit','props'],
      gates:[{id:'outpost-shuttle',kind:'shuttle',label:'Shuttle to Brick Town',to:'brk',via:'OUTPOST.shuttle'},{id:'outpost-jetty',kind:'ferry',label:'Outpost jetty',to:'island',via:'OUTPOST.ferry'}]}
  ];
  const BY={};M.forEach(m=>BY[m.id]=m);
  WREG.modules=M;WREG.list=()=>M.slice();WREG.get=id=>BY[id]||null;
  /* later parts add their own modules (edge maps, sub-maps) and gates */
  WREG.add=m=>{if(!m||!m.id)return null;if(BY[m.id]){Object.assign(BY[m.id],m);return BY[m.id];}M.push(m);BY[m.id]=m;return m;};
  WREG.addGate=(id,g)=>{const m=BY[id]||WREG.byZone(id);if(!m)return;/* edge gates name zones (cbd2 is module 'cbd'): store the module id */const t=BY[g.to]||!WREG.byZone(g.to)?g.to:WREG.byZone(g.to).id;g=Object.assign({},g,{to:t});m.gates=m.gates||[];if(!m.gates.some(x=>x.id===g.id))m.gates.push(g);};
  WREG.byZone=z=>M.find(m=>m.zone===z)||null;
  WREG.station=k=>M.find(m=>m.station===k)||null;
  // why a module is closed right now (null = open). Order: status, then Perth Pass, then its own rule.
  WREG.lock=function(id){const m=BY[id];if(!m)return 'Unknown map';
    if(m.status!=='live')return T(()=>isGM(),false)&&m.status==='lab'?null:(m.soon||RULES.soon(id));
    if(m.tier==='perth_pass'&&!pass())return m.name.en+' needs the Perth Pass';
    const r=RULES[m.unlock||'always'];return r?r(id):null;};
  WREG.open=id=>!WREG.lock(id);
  WREG.state=id=>{const m=BY[id];return m?{id,name:m.name,kind:m.kind,tier:m.tier,status:m.status,open:WREG.open(id),lock:WREG.lock(id)}:null;};
  WREG.here=()=>T(()=>WREG.byZone(zoneOf(player.x)),null);
  WREG.gates=id=>((BY[id]||{}).gates||[]).map(g=>Object.assign({},g,{open:BY[g.to]?WREG.open(g.to):false}));
  WREG.name=(id,lang)=>{const m=BY[id];if(!m)return id;const th=lang==='th'||(!lang&&T(()=>LANG==='th',false));return th?m.name.th:m.name.en;};
  // ---- QA: does the registry match the game? ----
  WREG.check=function(){const out=[];
    const has=z=>z==='island'||['freo','cbd','sp','vp','air','hi'].includes(z)||T(()=>!!TRIPS[z],false);
    M.forEach(m=>{
      if(m.status==='live'&&!has(m.zone))out.push(m.id+': zone '+m.zone+' not in the game');
      if(m.kind==='station'&&!T(()=>RAIL2.STATIONS[m.station],null))out.push(m.id+': station '+m.station+' not in RAIL2.STATIONS');
      (m.gates||[]).forEach(g=>{if(!BY[g.to])out.push(m.id+'.'+g.id+': gate to unknown '+g.to);});
    });
    T(()=>Object.keys(RAIL2.STATIONS).forEach(k=>{if(!WREG.station(k))out.push('RAIL2 station '+k+' missing from registry');}),0);
    return out.length?out:['ok: '+M.length+' modules, '+M.filter(m=>m.status==='live').length+' live'];};
})();
