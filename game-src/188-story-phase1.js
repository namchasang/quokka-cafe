// ---------- Main-story lines only for open maps (Paul, 12 Dec 2026: 'map ไหนยังไม่เปิดยังไม่ต้องมี main quest นั้น') ----------
// Phase 1 open maps: Rottnest (with the Serpentine Falls camp), Fremantle (and its station) and Brick Town. The story lines of maps that
// are not open yet stay out of the quest log, the HUD card and guidance, even if Kip has already been there: South Perth, Heirisson
// Island, Victoria Park, Perth CBD, 'Getting around Perth' (needs the Perth stations), road trips (the outer world is not open to players) and Perth Airport. Progress already made is kept.
// Open a map later by taking its id out of STORY_CLOSED. ?allstories = every line as before.
const STORY_CLOSED=/[?&#]allstories\b/.test(location.search+location.hash)?[]:['sp','hi','vp','cbd','perth','road','air'];
{const _so=storyOpen;storyOpen=function(a){if(STORY_CLOSED.includes(a))return false;return _so.apply(this,arguments);};
 const _st=storyTarget;storyTarget=function(a){if(STORY_CLOSED.includes(a))return null;return _st.apply(this,arguments);};
 setInterval(()=>{try{if(S&&S.track&&STORY_CLOSED.some(a=>S.track==='story_'+a))S.track=null;}catch(e){}},2000);}
