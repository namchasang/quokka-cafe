// ---------- Story: getting around Perth (Paul, Nov 2026) ----------
// "Getting around Perth" starts the first time Kip reaches the mainland: a ferry, then the train from Perth Station to Victoria Park and back.
// The road trip to Cervantes (hire car into the outer world) was removed with the outer world (Paul, 14 Dec 2026).
function rideLog(kind,to){S.rides=S.rides||{};S.rides[kind]=(S.rides[kind]||0)+1;if(to){S.rideTo=S.rideTo||{};S.rideTo[kind+':'+to]=1;}}
{const _sd=STORY_DEF;STORY_DEF=function(){const s=_sd();if(s.perth)return s;
  const ats=(lbl,list)=>()=>{const z=zoneOf(player.x),p=list[z]||list.any;return p?{x:p[0],z:p[1],label:lbl}:null;};
  s.perth={name:'Getting around Perth',short:'Perth transport',zones:['sp','cbd','vp','hi','freo'],chapters:[
   {title:'Ferries and trains',giver:'Station master Bev',intro:'G’day Kip! I’m Bev, I run the trains. Perth is easy once you know the tricks: ferries hop across the river, and trains run between Perth Station, Fremantle, Victoria Park and the airport. Walk onto the platform, step through an open door, pick where you’re going. Give it a go!',
    outro:'There you go, a proper Perth commuter! Tap your map any time to see the lines. And keep your eyes on your letterbox in Vic Park, I reckon someone’s writing to you.',coins:80,
    steps:[['Ride the ferry across the Swan River',{check:()=>!!(S.rides&&S.rides.ferry),at:ats('Ferry jetty',{sp:[150,-4.6],cbd:[652,-12]})}],
     ['Board a train at Perth Station',{check:()=>!!(S.rides&&S.rides.train),at:()=>({x:680,z:HUBS.train.stops.cbd.z,label:'Perth Station'})}],
     ['Ride the train to Victoria Park',{check:()=>!!(S.rideTo&&S.rideTo['train:vp']),at:ats('Train to Victoria Park',{cbd:[680,HUBS.train.stops.cbd.z],any:[680,HUBS.train.stops.cbd.z]})}],
     ['Ride the train back to Perth Station',{check:()=>!!(S.rideTo&&S.rideTo['train:cbd']),at:ats('Victoria Park Station',{vp:[558.6,-6.4]})}]]}]};
  return s;};}
STORY_ORDER.push('perth');
// a story line can open in several zones: intro and the quest arrow follow those zones too
{const _so=storyOpen;storyOpen=function(a){if(a==='perth'){S.seenZ=S.seenZ||{};return !!(S.seenZ.sp||S.seenZ.cbd||S.seenZ.vp);}return _so(a);};}
{const _st=storyTarget;storyTarget=function(a){const D=STORY_DEF()[a];if(D&&D.zones){if(!D.zones.includes(zoneOf(player.x))||!storyOpen(a))return null;const c=storyChap(a);if(!c)return null;const st=chapSteps(c).find(x=>!stepDone(x));return st?stepTarget(st):null;}return _st(a);};}
{let tt=0;const _tk=storyTick;storyTick=function(dt){_tk(dt);tt-=dt;if(tt>0||VISIT||!running||dlgOpen()||overlay||transit)return;tt=.7;const z=zoneOf(player.x);S.storyIntro=S.storyIntro||{};
  for(const a of ['perth']){const D=STORY_DEF()[a];if(!D.zones.includes(z)||!storyOpen(a))continue;const c=storyChap(a);if(!c)continue;const key=a+':'+(S.story[a]||0);
    if(!S.storyIntro[key]){S.storyIntro[key]=1;save();say([{who:c.giver,text:c.intro},{who:'New chapter',text:D.short+' story · Chapter '+((S.story[a]||0)+1)+': '+c.title+'. Open Quests to track it.'}]);return;}}};}
