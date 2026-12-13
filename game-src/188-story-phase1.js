// ---------- Main-story lines only for open maps (Paul, 12 Dec 2026: 'map ไหนยังไม่เปิดยังไม่ต้องมี main quest นั้น') ----------
// Phase 1 open maps: Rottnest (with the Serpentine Falls camp), Fremantle (and its station) and Brick Town. The story lines of maps that
// are not open yet stay out of the quest log, the HUD card and guidance, even if Kip has already been there: South Perth, Heirisson
// Island, Victoria Park, Perth CBD, 'Getting around Perth' (needs the Perth stations), road trips (the outer world is not open to players) and Perth Airport. Progress already made is kept.
// Open a map later by taking its id out of STORY_CLOSED. ?allstories = every line as before.
const STORY_CLOSED=/[?&#]allstories\b/.test(location.search+location.hash)?[]:['sp','hi','vp','cbd','perth','road','air'];
{const _so=storyOpen;storyOpen=function(a){if(STORY_CLOSED.includes(a))return false;return _so.apply(this,arguments);};
 const _st=storyTarget;storyTarget=function(a){if(STORY_CLOSED.includes(a))return null;return _st.apply(this,arguments);};
 setInterval(()=>{try{if(S&&S.track&&STORY_CLOSED.some(a=>S.track==='story_'+a))S.track=null;}catch(e){}},2000);}
/* Ferries to maps that are not open (Paul, 12 Dec 2026 'ก.'): Gus's ferry list shows South Perth and Perth CBD as 'opens soon'. The
   Fremantle ferry is train system 2's: once the Brick Town story starts it goes to Fremantle Station (trains only, the town needs the
   Perth Pass). The Fremantle story line needs the town, so it opens only with the Pass. */
const FERRY_CLOSED=/[?&#]allstories\b/.test(location.search+location.hash)?{}:{sp:'South Perth opens soon',cbd:'Perth CBD opens soon',hi:'Heirisson Island opens soon',vp:'Victoria Park opens soon'};
{const _oh=openHub;openHub=function(mode,from){if(mode!=='ferry')return _oh.apply(this,arguments);const _ot=openTravel;
   openTravel=function(t,sub,opts,cta){opts=(opts||[]).map(o=>o&&!o.here&&FERRY_CLOSED[o.id]?Object.assign({},o,{lock:'🔒 '+FERRY_CLOSED[o.id]}):o);return _ot.call(this,t,sub,opts,cta);};
   try{return _oh.apply(this,arguments);}finally{openTravel=_ot;}};
 const _so2=storyOpen;storyOpen=function(a){if(a==='freo'&&typeof hasPass==='function'&&!hasPass())return false;return _so2.apply(this,arguments);};}
/* Brick Town line guidance for Take me there (Paul, 12 Dec 2026: 'แก้ main quest ใน bricktown ทั้งหมดให้ใช้ take me there ได้'): on Rottnest the
   ferry is booked through Gus, so the line points at Gus (the jetty spot is out over the water); in Brick Town a step with no spot of its own
   (build a shop in the Island Builder) points at the station, the way home. */
{const _stb=storyTarget;storyTarget=function(a){const t=_stb.apply(this,arguments);if(a!=='brick')return t;let z='';try{z=zoneOf(player.x);}catch(e){}
   if(z==='island'&&t&&/^Ferry/.test(t.label||'')&&typeof gus!=='undefined'&&gus)return{x:gus.x,z:gus.z,label:'Talk to Gus · ferry to Fremantle Station'};
   if(!t&&z==='brk'){try{const s=HUBS.train.stops.brk;if(s)return{x:s.x,z:s.z,label:'Brick Town Station · train home to build'};}catch(e){}}
   return t;};}
/* Paul, 13 Dec 2026: 'คุยกับ gus แล้วถ้าจะไป fremantle ให้แก้เป็นไปลง fremantle train station เท่านั้น ไม่ลงใน map fremantle'.
   Every ferry ride to Fremantle (any hubGo('ferry','freo'), not only the jetty menu) lands at Fremantle Station; the town is reached
   through the station gate (Perth Pass check there). Quest texts say Fremantle Station. */
(()=>{try{if(typeof RAIL2==='undefined'||!RAIL2.ferryToStation)return;}catch(e){return;}
  const _hg=hubGo;hubGo=function(mode,z){try{if(mode==='ferry'&&z==='freo'&&zoneOf(player.x)!=='freo'&&!transit&&!VISIT){RAIL2.ferryToStation();return;}}catch(e){}return _hg.apply(this,arguments);};
  const fix=t=>typeof t==='string'?t.replace(/ferry to Fremantle(?! Station)/g,'ferry to Fremantle Station').replace(/Ferry to Fremantle(?! Station)/g,'Ferry to Fremantle Station'):t;
  const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();try{if(D.brick&&!D.brick.__fs){D.brick.__fs=1;D.brick.chapters.forEach(c=>{c.intro=fix(c.intro);c.outro=fix(c.outro);c.steps.forEach(st=>{if(Array.isArray(st)&&typeof st[0]==='string')st[0]=fix(st[0]);});});}}catch(e){}return D;};
  const _st=storyTarget;storyTarget=function(){const t=_st.apply(this,arguments);if(t&&t.label)t.label=fix(t.label);return t;};
})();

