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
