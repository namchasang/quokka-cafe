// ---------- Main quest: Kip's garden (Paul, 13 Dec 2026: 'เพิ่ม main quest แนะนำการไปแปลงผักและระบบปลูกผักด้วย') ----------
// Story line 'garden' (giver Gus), opens once 'Island life' is done, beside the Brick Town line: go to the garden beds, plant seeds,
// water them, harvest when the crop sparkles (crops grow one stage a night when watered; Quick harvest counts too).
// Only actions after the line starts count (S.gq counters, wrapped plant/waterPlot/harvest/quickHarvest). Bed targets go through
// the beds in PLOTS, so when the Quokka Farm sub-map is live (part 188-farm) they lead to its garden hut. ?nogardenq = off.
(()=>{if(/[?&#]nogardenq\b/.test(location.search+location.hash))return;
  const G=()=>{S.gq=S.gq||{};return S.gq;};
  const on=()=>{try{return storyOpen('garden')&&!!(S.storyIntro&&S.storyIntro['garden:0']);}catch(e){return false;}};
  const bump=k=>{try{if(on()&&((S.story||{}).garden||0)<1){G()[k]=(G()[k]||0)+1;save();}}catch(e){}};
  {const _p=plant;plant=function(){const n=(S.plots||[]).filter(Boolean).length;const r=_p.apply(this,arguments);if((S.plots||[]).filter(Boolean).length>n)bump('planted');return r;};}
  {const _w=waterPlot;waterPlot=function(){const r=_w.apply(this,arguments);bump('watered');return r;};}
  {const _h=harvest;harvest=function(){const r=_h.apply(this,arguments);bump('harvested');return r;};}
  try{const _q=quickHarvest;quickHarvest=function(){const c=S.coins;const r=_q.apply(this,arguments);if(S.coins<c){bump('planted');bump('harvested');}return r;};}catch(e){}
  const bed=(test,label)=>{try{const i=S.plots.findIndex(test);if(i<0||!PLOTS[i])return null;return{x:PLOTS[i].x,z:PLOTS[i].z+1.05,label};}catch(e){return null;}};
  const anyBed=()=>bed(()=>true,'Kip’s garden beds');
  const CH={title:'Kip’s garden',giver:'Gus',coins:100,
    intro:'Kip, a café that grows its own food is a café that lasts. Your garden beds are waiting: buy seeds, plant them, water them every day, and when they sparkle, harvest. Fresh produce opens new dishes on your menu.',
    outro:'Look at that, your very first harvest! Keep the beds busy: plant, water each day, harvest when they sparkle. Ollie at the seed shop gets new seeds in as the island grows.',
    steps:[
      ['Go to your garden beds',{check:()=>!!G().seen,at:()=>anyBed()}],
      ['Plant seeds in a garden bed (from 4 coins)',{check:()=>(G().planted||0)>=1,at:()=>bed(p=>!p,'🌱 Plant seeds')||anyBed()}],
      ['Water your crop with the watering can',{check:()=>(G().watered||0)>=1||(G().harvested||0)>=1,at:()=>bed(p=>p&&!p.w,'💧 Water your crop')||anyBed()}],
      ['Harvest when it sparkles (crops grow one stage each night if watered)',{check:()=>(G().harvested||0)>=1,at:()=>bed(p=>p&&p.g>=CROPS[p.k].days,'🧺 Harvest')||bed(p=>!!p,'Your crop · come back tomorrow')}]]};
  const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();if(!D.garden)D.garden={name:'Kip’s garden',short:'Garden',chapters:[CH]};return D;};
  {const i=STORY_ORDER.indexOf('howto');STORY_ORDER.splice(i>=0?i+1:STORY_ORDER.length,0,'garden');}
  /* Paul, 13 Dec 2026: Island life now teaches the farm itself, so this line only stays for saves that already started it */
  const _so=storyOpen;storyOpen=function(a){if(a==='garden')return !!(S.story&&(S.story.howto||0)>=1&&S.storyIntro&&S.storyIntro['garden:0']);return _so.apply(this,arguments);};
  const _st=storyTarget;storyTarget=function(a){if(a!=='garden')return _st.apply(this,arguments);const c=storyChap('garden');if(!c)return null;const s=chapSteps(c).find(x=>!stepDone(x));return s?stepTarget(s):null;};
  /* the intro (after Island life's outro), and 'saw the beds' when Kip is near one */
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;if(!storyOpen('garden')||((S.story||{}).garden||0)>0)return;
    S.storyIntro=S.storyIntro||{};
    if(!S.storyIntro['garden:0']){return;S.storyIntro['garden:0']=1;save();say([{who:'Gus',text:CH.intro},{who:'New chapter',text:'Kip’s garden · '+CH.title+'. Open Quests to track it, then tap Take me there.'}]);return;}
    if(!G().seen&&(PLOTS||[]).some(p=>Math.hypot(p.x-player.x,p.z-player.z)<5)){G().seen=1;save();}}catch(e){}},1500);
  window.__GARDENQ={CH,G};
})();
