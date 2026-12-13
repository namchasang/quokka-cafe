// ---------- Gus lends Kip the fishing rod (Paul, 13 Dec 2026: 'คุยกับ gus แล้วได้ rod จากนั้นพอ marlo แล้วไป serpentine ได้โดยไม่ต้องมี rod') ----------
// Fishing used to open with the first crop or on day 3 (the garden step is gone, so 'Island life: Catch a fish' could stall).
// Now the first talk with Gus (plain talk or his jetty desk) hands over his old rod: S.rodGus, and the 'fishing' unlock reads it.
// Marlo's ride to Serpentine Falls never needed the rod; she no longer sends Kip to Gus first. ?norodgus = old rule.
(()=>{if(/[?&#]norodgus\b/.test(location.search+location.hash))return;
  try{const u=UNLOCKS.find(q=>q.id==='fishing');if(u){const ok=u.ok;u.ok=()=>!!S.rodGus||ok();u.how='Talk to Gus at Main Jetty';u.mail=null;}}catch(e){}
  const LINES=[{who:'Gus',text:'Before I forget, Kip: here’s my old fishing rod. I never use it. Cast off the side of the jetty, or anywhere the water’s deep enough.'},
    {who:'🎣 Fishing open',text:'Tap “Fish here” at a fishing spot. Wait for the float to go under, then tap!'}];
  function give(then){S.rodGus=1;try{save();}catch(e){}say(LINES,then);}
  const _tg=talkGus;talkGus=function(){if(S&&!S.rodGus){const self=this,a=arguments;give(()=>_tg.apply(self,a));return;}/* metGus stays for talkGus, so his first-meeting lines still play */return _tg.apply(this,arguments);};
  try{if(typeof GUSDESK!=='undefined'&&GUSDESK.on){const _o=GUSDESK.open;GUSDESK.open=function(){if(S&&!S.rodGus){S.metGus=true;give(()=>_o());return;}return _o.apply(this,arguments);};}}catch(e){}
  /* Marlo: the van is open to everyone; no 'get a rod first' line */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{for(const t of T){if(t&&t.label==='Talk to Marlo'&&!unlocked('fishing')){t.act=()=>say([{who:'Marlo',text:'G’day, Kip! Hop in the van whenever you like: I’ll drive you up to Serpentine Falls. Chop some wood, have a swim, toast a marshmallow.'},{who:'Marlo',text:'And once Gus lends you a rod, I’ve got a fishing job for you round the island.'}]);}}}catch(e){}return T;};
  window.__RODGUS={give};
})();
