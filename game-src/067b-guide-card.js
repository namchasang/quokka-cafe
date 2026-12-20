// ---------- Quest guidance follows the quest card (Paul, 14 Dec 2026) ----------
// Paul's screenshots: during the Island life step 'Ride with Marlo…' the card's pin and Take me there pointed at a ready strawberry,
// and in café hours at 'Café counter'. Now the pin follows the quest the HUD card shows (tracked quest, else the main goal, else the next
// unfinished one): a story line's own step target wins; when that step has no spot, unrelated chores (café work, harvest, watering)
// never fill in. Café work (Make / Serve / Café counter) is never a guidance target at all.
// Also: one Rottnest seagull sits still on the wharf plaza (window.__GULLPERCH, used by part 033) so 'Catch a seagull on camera' can be
// done, and the dialogue text uses the whole width of the box.
(()=>{
  const CAFEJOB=/^(Make |Serve |Café counter)/,CHORE=/^(Harvest |Water )/;
  function cardQuest(){try{const L=QUESTS().filter(x=>x.open),dn=x=>x.steps.length&&x.steps.every(y=>y[1]);
    const tq=L.find(x=>x.id===S.track&&!dn(x)&&!x.locked),mq=L.find(x=>x.id==='main');return tq||(window.__advPath&&__advPath()?L.find(x=>/^story_adv/.test(x.id)&&!dn(x)):null)||(mq&&!dn(mq)&&!(window.__advPath&&__advPath())?mq:null)||L.find(x=>!dn(x)&&!x.locked&&x.id!=='main')||(mq&&!dn(mq)?mq:null)||null;}catch(e){return null;}}
  const _qt=questTarget;
  questTarget=function(){const card=cardQuest();
    if(card&&/^story_/.test(card.id)){let t=null;try{t=trackTarget(card.id);}catch(e){}if(t)return t;
      const r=_qt.apply(this,arguments);return r&&!CAFEJOB.test(r.label||'')&&!CHORE.test(r.label||'')?r:null;}
    const r=_qt.apply(this,arguments);return r&&CAFEJOB.test(r.label||'')?null:r;};
  window.__GUIDECARD={cardQuest};
  /* the perched gull: on the wharf plaza paving (inland lantern corner), else just in front of the café */
  window.__GULLPERCH=()=>{try{if(zoneOf(player.x)!=='island')return null;const W=window.__WPZ,sl=W&&W.slab;
      if(sl){const du=sl.DEP/2-1.1,dv=-(sl.WID/2-1.1);const x=sl.c0[0]+sl.ux*du+sl.vx*dv,z=sl.c0[1]+sl.uz*du+sl.vz*dv;return[x,z,(sl.top||groundY(x,z))+.38];}
      const p=IW(2.6,4.2);return[p.x,p.z,groundY(p.x,p.z)+.38];}catch(e){return null;}};
  try{const st=document.createElement('style');st.textContent='#dlg p{max-width:none!important}';document.head.appendChild(st);}catch(e){}
})();
