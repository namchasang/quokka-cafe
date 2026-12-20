// ---------- New game starts at Fremantle Station (WO-1, Paul 19 Dec 2026, option ก) ----------
// Every NEW game (all players): after the three comic pages (part 188-prologue-newgame) Kip is put on Fremantle Station's forecourt,
// Stationmaster Fenn talks to him and a popup shows the two ways: Adventurer (battle; real for GM accounts, 'coming soon' for everyone
// else, FERN_LIVE stays false) or the cozy way (gate -> ticket office -> ferry to Rottnest). Guidance only, nothing is locked. The Main quest
// tab gets a cozy line and a battle line (locked for non-GM). Kip's opening lines are said when he first lands on Rottnest.
// Old saves are untouched (S.ng is only set by a new game). New game never loads a cloud slot (cloud loading is only the manual button in Account).
// ?nonewfreo = old start at the café. window.__NGFREO.
const NGFREO_LIVE=!/[?&#]nonewfreo\b/.test(location.search+location.hash);
if(NGFREO_LIVE)(()=>{
  const NG={on:true};window.__NGFREO=NG;
  const gm=()=>{try{return isGM()||brewAllowed();}catch(e){return false;}};
  const inFre=()=>{try{return zoneOf(player.x)==='r2fre';}catch(e){return false;}};
  const CSS=document.createElement('style');CSS.textContent='#ngOv{position:fixed;inset:0;z-index:96;display:grid;place-items:center;background:rgba(20,16,12,.4);font-family:inherit}#ngOv[hidden]{display:none}#ngOv .c{width:min(440px,calc(100vw - 28px));background:linear-gradient(#fdf7ea,#f4e6c8);border:3px solid #b07a45;border-radius:16px;padding:16px;color:#4a3320;box-shadow:0 8px 30px rgba(0,0,0,.35)}#ngOv h3{margin:0 0 6px;font-size:18px}#ngOv p{margin:0 0 10px;font-size:14px;line-height:1.35}#ngOv button{display:block;width:100%;margin:6px 0;padding:10px 12px;border-radius:12px;border:2px solid #8a5a32;background:#fff8e6;color:#4a3320;font:inherit;font-weight:700;text-align:left;cursor:pointer}#ngOv button small{display:block;font-weight:400;opacity:.8}#ngOv button[disabled]{opacity:.55;cursor:default}';document.head.appendChild(CSS);
  const ov=document.createElement('div');ov.id='ngOv';ov.hidden=true;document.body.appendChild(ov);
  const close=()=>{ov.hidden=true;};
  function popup(){
    const g=gm();
    ov.innerHTML='<div class="c"><h3>Two ways to start</h3><p>Pick what sounds fun. Nothing is locked: you can switch any time from the Quests list.</p>'
     +'<button id="ngBat" '+(g?'':'disabled')+'>⚔️ Adventurer · battle<small>'+(g?'Talk to Stationmaster Fenn, then ride the red train to Brick Town.':(window.__FERN&&__FERN.live?'Sign in with Google (Account in the menu) to play the battle line.':'Coming soon: the adventurers’ guild opens soon.'))+'</small></button>'
     +'<button id="ngCoz">☕ Cozy · Kip’s café<small>Tap through the gate, buy a ferry ticket at the ticket room and sail to Rottnest.</small></button></div>';
    ov.hidden=false;
    ov.querySelector('#ngCoz').onclick=()=>{choose('cozy');};
    const b=ov.querySelector('#ngBat');if(g)b.onclick=()=>{choose('battle');};}
  function choose(p){close();
    /* old saves have no S.ng: the choice still works, it only picks the tracked quest (Paul, 20 Dec 2026: 'ไม่เห็นมีหน้าต่างให้เลือกเล่นว่าจะไปสาย cozy หรือ battle') */
    if(S.ng){S.ng.path=p;S.ng.seen=1;S.track=p==='battle'?'story_adventurer':'story_cozy';}else if(p==='battle')S.track='story_adventurer';
    try{save();}catch(e){}
    if(p==='battle'){let st=false;try{st=BW01.stage()===0&&BW01.fennStart();}catch(e){}if(!st){try{BW01.log();}catch(e){}}return;}
    if(S.ng&&!S.ng.cards){S.ng.cards=1;try{openQuest('main',true);}catch(e){}}}
  /* the two-ways choice as answer buttons in the talk box (part 188-dlgchoice, Look Lab ?dlgchoice) or the old window */
  function sayPick(lines){const DC=window.__DLGCHOICE;if(!(DC&&DC.on))return say(lines,popup);const g=gm(),L=lines.slice(),last=Object.assign({},L.pop());
    last.choices=[{icon:'⚔️',label:'Adventurer · battle',sub:g?'Ride the red train to Brick Town and fight your way to the Adventurer Pub.':(window.__FERN&&__FERN.live?'Sign in with Google (Account in the menu) to play the battle line.':'Coming soon: the adventurers’ guild opens soon.'),disabled:!g,act:()=>choose('battle')},
      {icon:'☕',label:'Cozy · Kip’s café',sub:'Buy a ferry ticket at the ticket room and sail to Rottnest.',act:()=>choose('cozy')}];
    L.push(last);say(L);}
  NG.sayPick=sayPick;
  function fenn(){
    if(!S.ng)S.ng={};
    const first=!S.ng.met;S.ng.met=1;
    if(first)sayPick([{who:'Kip',text:'Fremantle… I’m finally here.'},{who:'Kip',text:'Uni’s done, and the dream I’ve had since I was little starts today: a café by the jetty on Rottnest, all my own.'},{who:'Kip',text:'First, I need to find the way across to the island.'},{who:'Stationmaster Fenn',text:'Welcome to Fremantle Station! Trains, ferries… it all starts here.'},{who:'Stationmaster Fenn',text:gm()?'Want to try the adventurer’s road, or the quiet café life on Rottnest?':'The adventurers’ guild opens soon. For now, the ticket room on Platform 1 sells ferry tickets to Rottnest Island.'}]);
    else if(gm()&&S.ng.path==='battle'&&BW01.stage()===0){if(!BW01.fennStart())BW01.log();}
    else sayPick([{who:'Stationmaster Fenn',text:gm()?'Changed your mind? Pick a road.':'The adventurers’ guild opens soon. The ticket room is at the left end of Platform 1.'}]);}
  /* Fenn can be talked to by everyone, any time (Paul, 20 Dec 2026: 'คุยกับ fenn ไม่ได้': the tap point used to exist only on a new game (non-GM) or at BW01 stage 0 (GM)) */
  function fennAny(){try{if(S.ng)return fenn();}catch(e){}
    /* every talk with Fenn ends at the two-ways window while the Adventurer path has not started */
    let pick=true;try{pick=!(typeof BW01!=='undefined'&&BW01.stage()>0);}catch(e){}
    (pick?sayPick:say)([{who:'Stationmaster Fenn',text:'G’day, Kip! Trains, ferries… it all starts here at Fremantle Station.'},{who:'Stationmaster Fenn',text:pick?'Where to today? The cozy way home to your café, or the adventurer’s road?':'The red train to Brick Town leaves from Platform 2, over the footbridge. Ferry tickets to Rottnest are at the ticket room, left end of Platform 1.'}]);}
  NG.fenn=fenn;NG.popup=popup;NG.fennAny=fennAny;
  /* new game: swallow the café opening lines, go to the station, talk to Fenn */
  const _say=say;NG.held=[];say=function(lines,done){try{/* new game: Rottnest's own welcome lines (chapter intro, café how-to...) wait until Kip first lands on the island (Paul, 19 Dec 2026) */const kipL=Array.isArray(lines)&&lines.length&&/^Kip: Mum, Dad/.test(typeof lines[0]==='string'?lines[0]:'');if(kipL&&S&&S.ng&&S.ng.arr)NG.kipSaid=1;if(NG.hold&&!NG.kipSaid&&running&&zoneOf(player.x)==='island'&&!kipL){NG.held.push([lines,done]);return;}}catch(e){}try{if(NG.swallow&&Array.isArray(lines)&&lines.length&&/^Kip: Mum, Dad/.test(typeof lines[0]==='string'?lines[0]:(lines[0]&&lines[0].text)||'')){NG.swallow=0;return;}}catch(e){}return _say.apply(this,arguments);};
  const _sg=startGame;startGame=function(data){
    if(data)return _sg.apply(this,arguments);
    NG.swallow=1;NG.hold=1;NG.t0=Date.now();
    const r=_sg.apply(this,arguments);
    (function go(){
      try{if(NG.t0&&Date.now()-NG.t0>60000){NG.swallow=0;return;}
        if(!running){NG.t0=Date.now();setTimeout(go,500);return;}/* the 60 s limit counts from when the game runs, not from the New game tap (story pages + island loading took longer: Paul, 19 Dec 2026 'ทำไมเริ่มเกมใหม่ไม่เริ่มที่ fremantle station') */
        if(!S.ng)S.ng={path:null,met:0};
        if(!(typeof RAIL2!=='undefined'&&RAIL2.on)){NG.swallow=0;_say(['Kip: Mum, Dad… I made it to Rottnest.','Kip: Uni’s done, and the dream I’ve had since I was little starts today: a café by the jetty, all my own.'],()=>openQuest('main',true));return;}
        if(transit||dlgOpen()||overlay){setTimeout(go,500);return;}
        NG.swallow=0;RAIL2.went=1;RAIL2.enter('fre');
        let t1=Date.now();setTimeout(function w(){try{/* the wait counts only after the station has loaded (a slow first load used up the old 40 s) */if(transit){t1=Date.now();return setTimeout(w,500);}if(!inFre()&&Date.now()-t1<20000)return setTimeout(w,500);if(inFre()&&!(S.ng&&S.ng.met))fenn();}catch(e){}},1500);}catch(e){}})();
    return r;};
  /* Fenn is reachable by everyone */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(inFre()&&S&&!T.some(t=>/Fenn|นายสถานี/.test(t.label||''))){const st=RAIL2.STATIONS.fre;T.push({x:st.x+2,z:4.2,r:2.8,label:'Talk to Stationmaster Fenn',act:fennAny});}}catch(e){}return T;};
  /* quest lines */
  const _Q=QUESTS;QUESTS=function(){const L=_Q.apply(this,arguments);try{if(!S||!S.ng)return L;const n=S.ng;
    L.push({id:'story_cozy',title:'☕ Cozy · Kip’s café on Rottnest',giver:'Ticket Officer Mavis',desc:'Go through the ticket gate to Platform 1, buy a ferry ticket at the ticket room and sail to Rottnest Island.',steps:[['Tap the ticket gate onto the platforms',!!n.gate],['Buy a ferry ticket at the ticket room (left end of Platform 1)',!!n.ticket],['Sail to Rottnest Island',!!n.arr]],reward:'Your café',open:true});
    if(!gm())L.push({id:'story_battle_soon',title:'⚔️ Adventurer · coming soon',giver:'Stationmaster Fenn',desc:(window.__FERN&&__FERN.live?'The battle line needs a Google account so your rewards are saved. Sign in from Account in the menu.':'The adventurers’ guild opens soon. Stationmaster Fenn will point the way when it does.'),steps:[['Opens soon',false]],reward:'Adventurer path',open:true,locked:true});}catch(e){}return L;};
  const _tt=trackTarget;trackTarget=function(id){
    if(id==='story_battle_soon')return null;
    if(id!=='story_cozy')return _tt.apply(this,arguments);
    try{const st=RAIL2.STATIONS.fre;if(S.ng&&S.ng.arr)return null;
      if(!inFre())return {zone:'r2fre',x:st.x,z:4.2,label:'Fremantle Station'};
      if(!S.ng.gate)return {zone:'r2fre',x:st.x,z:2.45,label:'Ticket gate'};
      return {zone:'r2fre',x:st.x-10.4,z:.3,label:'Ticket room'};}catch(e){}return null;};
  /* progress */
  setInterval(()=>{try{if(!S||!S.ng||!running)return;const z=zoneOf(player.x);
    if(z==='r2fre'){S.ng.left=1;if(player.z<1.9&&!S.ng.gate)S.ng.gate=1;}
    if(z==='island'&&S.ng.left&&!S.ng.arr){S.ng.gate=S.ng.ticket=S.ng.arr=1;
      if(!S.ng.lines){S.ng.lines=1;setTimeout(()=>{if(!dlgOpen())say(['Kip: Mum, Dad… I made it to Rottnest.','Kip: Uni’s done, and the dream I’ve had since I was little starts today: a café by the jetty, all my own.','Kip: Now to save enough so you can come live here too.',{who:'How to play',text:'Tourists arrive on the ferries from Fremantle, about once an hour. Walk to the counter to make what they want, then carry it to their table.'},{who:'How to play',text:'At 4pm the café closes. Explore the island, tend your garden and help the locals. Days end at 10pm.'}]);},2500);}
      if(S.track==='story_cozy')S.track=null;try{save();}catch(e){}}
    if(z==='island'&&S.ng.arr&&NG.held.length&&!dlgOpen()&&!overlay&&!transit&&(NG.ta=NG.ta||Date.now())&&Date.now()-NG.ta>(NG.kipSaid?4500:15000)){NG.hold=0;const h=NG.held.shift();_say(h[0],h[1]);}}catch(e){}},700);
  const _hg=hubGo;hubGo=function(m,z){try{if(m==='ferry'&&z==='island'&&S&&S.ng){S.ng.ticket=1;
      /* the comic story pages play once, on Kip's first ferry to Rottnest, then the ferry goes (Paul, 20 Dec 2026) */
      if(!S.ng.story&&window.__STORY&&!/[?&#]noprologue\b/.test(location.search+location.hash)){S.ng.story=1;try{save();}catch(e){}const self=this,args=arguments;__STORY.open(()=>_hg.apply(self,args));return;}}}catch(e){}return _hg.apply(this,arguments);};
})();
