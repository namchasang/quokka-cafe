// ---------- Scene art (Paul, 12 Dec 2026: 'รูปฉากต่างๆ ในเกม เอาไปประกอบเป็นภาพช่วงรอระหว่างโหลด หรือภาพประกอบในหน้าต่าง quest') ----------
// Paul's painted scenes (art/scenes/*.webp, 1600 px) are used in three places:
// 1. Arrival card: when Kip lands in another map (train, ferry, van, gate...), the map's painting covers the screen for a moment
//    with the place name, then fades, so the heavy first frames happen behind it.
// 2. First load: the island-building veil shows a painting instead of the plain blue.
// 3. Quests panel: each quest's picture is the painting of the place it happens in (Rottnest quests keep the key art).
// Rottnest paintings (Paul, 13 Dec 2026): Kip fishing off the jetty, Kip with an ice cream by the beach (arrival card, load veil,
// fishing/boat quests and food/beach quests; the Guide pages take turns with the key art).
// The airport painting is not used: it shows real airline liveries. ?noscenes = off.
var SCENES_LIVE=true;
const SCENES={on:SCENES_LIVE&&!/[?&#]noscenes\b/.test(location.search+location.hash),shown:0};window.__SCENES=SCENES;
if(SCENES.on)(()=>{
  const P='art/scenes/';
  const IMG={island:['home-art.webp',P+'rottnest-jetty-fishing.webp',P+'rottnest-icecream.webp'],freo:[P+'freo-street.webp',P+'freo-hill.webp'],r2fre:[P+'freo-station.webp'],cbd:[P+'perth-day.webp',P+'perth-sunset.webp'],
    sp:[P+'perth-day.webp',P+'perth-sunset.webp'],hi:[P+'perth-day.webp'],r2cbd:[P+'perth-day.webp'],srp:[P+'serpentine.webp'],brk:[P+'brick-town.webp'],r2brk:[P+'brick-town.webp']};
  const POOL=[P+'rottnest-jetty-fishing.webp',P+'rottnest-icecream.webp',P+'freo-hill.webp',P+'perth-day.webp',P+'serpentine.webp',P+'brick-town.webp',P+'esperance.webp',P+'freo-street.webp'];
  const NAME={island:'Rottnest Island',freo:'Fremantle',r2fre:'Fremantle Station',cbd:'Perth City',sp:'South Perth',hi:'Heirisson Island',r2cbd:'Perth Station',
    srp:'Serpentine Falls',brk:'Brick Town',r2brk:'Brick Town Station',vp:'Victoria Park',r2vp:'Victoria Park Station',air:'Perth Airport',r2air:'Airport Central'};
  const night=()=>{try{return S.time<360||S.time>1110;}catch(e){return false;}};
  SCENES.pick=z=>{const L=IMG[z];if(!L)return SCENES.any?POOL[Math.floor(Math.random()*POOL.length)]:null;if(L.length>1&&(z==='cbd'||z==='sp'))return L[night()?1:0];return L[Math.floor(Math.random()*L.length)];};
  // Let nearby gates take priority. Avoid a burst of full-size downloads on mobile.
  setTimeout(()=>{
    if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
    const queue=[...new Set(Object.values(IMG).flat().concat(POOL))];
    function next(){
      if(!queue.length)return;
      if(document.hidden||typeof transit!=='undefined'&&transit){setTimeout(next,2000);return;}
      const i=new Image();i.fetchPriority='low';i.decoding='async';
      i.onload=i.onerror=()=>setTimeout(next,900);
      i.src=queue.shift();
    }
    next();
  },12000);

  /* 1. arrival card */
  const card=document.createElement('div');card.id='sceneCard';
  card.style.cssText='position:fixed;inset:0;z-index:30;pointer-events:none;opacity:0;transition:opacity .6s;background:#1c2a38 center/cover no-repeat;display:none';
  card.innerHTML='<div style="position:absolute;left:0;right:0;bottom:0;padding:18px 22px 22px;background:linear-gradient(transparent,rgba(20,28,40,.72));color:#fff8ea;font:700 26px Fredoka,Mitr,system-ui,sans-serif;text-shadow:0 2px 6px rgba(0,0,0,.45)"><span></span><small style="display:block;font:500 14px Fredoka,Mitr,system-ui,sans-serif;opacity:.85;margin-top:2px"></small></div>';
  document.body.appendChild(card);let hideT=0;
  SCENES.show=function(z,ms,any,art,label){SCENES.any=!!any;const u=art||SCENES.pick(z);SCENES.any=false;if(!u)return;SCENES.shown++;
    card.style.backgroundImage='url('+u+')';card.querySelector('span').textContent=(typeof trS==='function'?trS(label||NAME[z]||''):label||NAME[z]||'');
    card.querySelector('small').textContent=(typeof trS==='function'?trS('Arriving…'):'Arriving…');
    card.style.display='block';card.style.transition='none';card.style.opacity='1';void card.offsetWidth;card.style.transition='opacity .6s';
    clearTimeout(hideT);hideT=setTimeout(()=>{card.style.opacity='0';hideT=setTimeout(()=>{card.style.display='none';},650);},ms||1400);};
  SCENES.hide=function(ms){clearTimeout(hideT);hideT=setTimeout(()=>{card.style.opacity='0';hideT=setTimeout(()=>{card.style.display='none';},650);},ms||0);};
  let lz=null,lx=null,lzz=null;
  setInterval(()=>{try{if(!running||VISIT){lz=null;return;}const z=zoneOf(player.x);
    if(lz!==null&&z!==lz&&Math.hypot(player.x-lx,player.z-lzz)>30&&IMG[z]&&card.style.opacity!=='1')SCENES.show(z);
    lz=z;lx=player.x;lzz=player.z;}catch(e){}},120);

  /* 2. first-load veil */
  (function veil(n){const v=document.getElementById('ibVeil');if(!v){if(n<40)setTimeout(()=>veil(n+1),150);return;}
    const u=POOL[Math.floor(Math.random()*POOL.length)];v.style.background='linear-gradient(rgba(20,40,60,.35),rgba(20,40,60,.55)),url('+u+') center/cover no-repeat,#3f9fb8';})(0);

  /* 3. quest pictures */
  const RULES=[[/serpentine|camp|falls|marlo|campfire|possum|marshmallow|weekend|meteor/i,P+'serpentine.webp'],[/brick/i,P+'brick-town.webp'],
    [/station|train|platform/i,P+'freo-station.webp'],[/fremantle|freo|b-shed|markets/i,P+'freo-street.webp'],[/perth city|\bcbd\b|south perth|mends|swan river|heirisson|elizabeth quay|kings park/i,P+'perth-day.webp'],
    [/esperance/i,P+'esperance.webp'],[/\bfish|fishing|jetty|wreck|snorkel|boat|dive|trawler/i,P+'rottnest-jetty-fishing.webp'],[/ice.?cream|snack|eat out|food|picnic|beach|stroll|lighthouse/i,P+'rottnest-icecream.webp']];
  SCENES.questPic=q=>{if(!q)return null;const t=[q.title,q.giver,q.desc].concat((q.steps||[]).map(x=>x[0])).join(' ');for(const [re,u] of RULES)if(re.test(t))return u;return null;};
  if(typeof renderQuest==='function'){const _rq=renderQuest;renderQuest=function(){const r=_rq.apply(this,arguments);
    try{const pic=document.querySelector('#questOv .h2rp .pic');if(pic){const id=(document.querySelector('#questOv .row.on')||{}).dataset;const qid=id&&id.q;
      const q=qid?QUESTS().find(x=>x.id===qid):null;const u=SCENES.questPic(q);if(u){pic.style.backgroundImage='url('+u+')';pic.style.backgroundPosition='50% 50%';}}}catch(e){}return r;};}
  /* the ferry ride to Rottnest crosses open sea with old 2D folk on the jetty: Paul's Rottnest painting covers it until Kip stands on the island
     (Paul, 20 Dec 2026: 'เมื่อลองซื้อตั๋วเรือ ให้ใส่ art/scene เกาะ rottnest island มาบังฉาก'; ?noferryart = off) */
  if(typeof hubGo==='function'&&!/[?&#]noferryart\b/.test(location.search+location.hash)){const _hgS=hubGo;hubGo=function(m,z){let on=false;
    try{on=m==='ferry'&&z==='island'&&zoneOf(player.x)!=='island';}catch(e){}
    if(on)SCENES.show('island',60000,true,P+'rottnest-jetty-fishing.webp','Rottnest Island');
    const r=_hgS.apply(this,arguments);
    if(on){const t0=Date.now(),x0=player.x,z0=player.z;let seen=0;(function w(){let done=false;try{const isl=zoneOf(player.x)==='island';if(!transit&&!isl&&Date.now()-t0>1200&&Math.hypot(player.x-x0,player.z-z0)<.5)done=true;/* refused (no coins...): Kip never moved */
        if(isl&&!transit){seen=seen||Date.now();if(Date.now()-seen>700)done=true;}else seen=0;}catch(e){done=true;}
      if(done||Date.now()-t0>45000)return SCENES.hide(200);setTimeout(w,250);})();}
    return r;};}
})();
