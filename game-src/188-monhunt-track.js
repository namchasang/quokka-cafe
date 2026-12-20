// ----- Monster hunts as a tracked quest (Paul, 20 Dec 2026: 'ปรับปรุง take me there จากปุ่มในหน้าต่าง monster ให้ใช้งานได้เหมือนเวลาใน track quest') -----
// Take me there in the Battle Journal's Monsters tab used to start one walk and forget it: no HUD card, no map pin, and once the walk
// stopped (a panel, a talk, the 6-minute chain limit) there was nothing to press again. Now it makes a quest 'monhunt' in the quest log
// ('⚔️ Hunt · <monster> · <map>', Side tab), tracks it (S.track), and starts the same walk. So the HUD card shows it, the map pin and the
// guidance line point at it, and the card's 🧭 Take me there carries on from any map (trackTarget -> monAim -> brewTravel, like the
// Adventurer quest and the daily hunts). Steps: reach the map, defeat 5 monsters there (any monster in that map counts; kills from
// scene.js gain() -> __JOBQ.kill). When done the track is let go and the entry stays as Completed until the next hunt replaces it.
// State S.monHunt {zone, pack, name, lv, t, there, n, done}. ?nomonhunt = the old one-off walk. QA: __MONTRACK.
(function(){
  if(/[?&#]nomonhunt\b/.test(location.search+location.hash))return;
  const MAPN={fleigh:'Leighton Beach',fsouth:'South Beach',tlow:'Mill Lake',sjar:'Jarrah Forest',tgorge:'Valley Bridge',bsalt:'Salt Lake',bflow:'Wildflower Plains',bdig:'Old Diggings',outpost:'Brick Outpost',fernpub:'Adventurer Pub'};
  const NEED=5;
  const H=()=>S&&S.monHunt;
  function hook(n){const M=window.__MONHUNT;if(!M||!M.go){if((n||0)<40)setTimeout(()=>hook((n||0)+1),500);return;}if(M.go.__trk)return;
    const g0=M.go;
    M.go=function(z,pack,name,lv){const ok=g0.apply(this,arguments);if(ok===false)return ok;
      try{S.monHunt={zone:z,pack:!!pack,name:name||'',lv:lv||'',t:Date.now(),there:zoneOf(player.x)===z,n:0,done:false};S.track='monhunt';try{save();}catch(e){}
        toast('🧭 Tracking: '+title(),2.6);}catch(e){}
      return ok;};
    M.go.__trk=1;}
  hook(0);
  function title(){const h=H();if(!h)return '';return '⚔️ Hunt · '+(h.name?h.name+' · ':'')+(MAPN[h.zone]||h.zone);}
  // the quest log
  const _q=QUESTS;QUESTS=function(){const L=_q.apply(this,arguments);try{const h=H();if(h&&h.zone){
    const m=MAPN[h.zone]||h.zone;
    L.push({id:'monhunt',title:title(),giver:'Battle Journal · Monsters',
      desc:'A hunt you picked in the Battle Journal'+(h.name?': '+h.name:'')+' at '+m+(h.lv?' ('+h.lv+')':'')+'. Take me there walks the real way (gates, train, ferry), map by map. Defeat '+NEED+' monsters there to finish. Pick another monster in the journal to change the hunt.',
      steps:[['Go to '+m,!!(h.there||h.done)],['Defeat '+NEED+' monsters at '+m+' ('+Math.min(NEED,h.n||0)+'/'+NEED+')',!!h.done]],
      reward:'Battle XP and drops',open:true});}}catch(e){}return L;};
  // Track / Take me there / map pin: the hunt map, walked the real way (bw targets go through brewTravel)
  const _tt=trackTarget;trackTarget=function(id){if(id!=='monhunt')return _tt.apply(this,arguments);const h=H();if(!h||h.done)return null;
    try{return monAim({zone:h.zone,x:0,z:0,label:(h.name?h.name+' · ':'')+(MAPN[h.zone]||h.zone),bw:true,mon:true,pack:h.pack});}catch(e){return null;}};
  // progress: reaching the map, kills there
  setInterval(()=>{try{const h=H();if(!h||h.done||h.there||!running)return;if(zoneOf(player.x)===h.zone&&!transit){h.there=true;try{save();}catch(e){}toast('✔ Arrived at '+(MAPN[h.zone]||h.zone),2.2);}}catch(e){}},1000);
  function kill(sp,map){const h=H();if(!h||h.done||map!==h.zone)return;h.there=true;h.n=(h.n||0)+1;
    if(h.n>=NEED){h.done=true;if(S.track==='monhunt')S.track=null;toast('✔ Hunt done: '+title().replace(/^⚔️ /,''),3);}else toast('Hunt '+h.n+'/'+NEED,1.4);try{save();}catch(e){}}
  (function hk(n){const J=window.__JOBQ;if(J&&J.kill&&!J.kill.__mht){const k0=J.kill;J.kill=function(sp,map){try{kill(sp,map);}catch(e){}return k0.apply(this,arguments);};J.kill.__mht=1;return;}
    if(!J){window.__JOBQ={kill:function(sp,map){try{kill(sp,map);}catch(e){}}};window.__JOBQ.kill.__mht=1;return;}
    if((n||0)<20)setTimeout(()=>hk((n||0)+1),1000);})(0);
  window.__MONTRACK={kill,title,NEED};
})();
