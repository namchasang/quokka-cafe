// ----- Get off the ride to talk (Paul, 20 Dec 2026: 'ตอนคุยกับ npc ให้ออกจาก v vehicle') -----
// When a talk box opens with someone speaking (a line with a `who` that is not Kip), Kip gets off whatever he rides:
// bike / Garage ride or car (player.bike), the camp quad (__ATV.park) or the road-trip car (__ROADTRIP.park).
// Kip's own lines and plain notices (no `who`) leave him riding. ?notalkoff = off. QA: __TALKOFF.off().
(function(){
  if(/[?&#]notalkoff\b/.test(location.search+location.hash))return;
  function off(){let did=false;
    try{const A=window.__ATV;if(A&&A.on&&A.park){A.park();did=true;}}catch(e){}
    try{const R=window.__ROADTRIP;if(R&&R.car&&R.car.on&&R.park){R.park();did=true;}}catch(e){}
    if(player&&player.bike){player.bike=false;did=true;}
    return did;}
  const npcLine=l=>l&&typeof l==='object'&&l.who&&!/^kip\b/i.test(String(l.who).trim());
  const _say=say;say=function(lines,done){try{if(running&&Array.isArray(lines)&&lines.some(npcLine))off();}catch(e){}return _say.apply(this,arguments);};
  window.__TALKOFF={off};
})();
