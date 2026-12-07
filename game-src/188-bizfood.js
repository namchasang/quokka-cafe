// ---------- Eat out on the island (Paul, 7 Dec 2026: 'ให้ซื้อของกินจากธุรกิจอื่นใน map ได้') ----------
// Every place to eat built in the Island Builder (taco truck, gelato, seaside café, bay kitchen, Thai, fish & chips, corner pub) now
// sells food in the game: walk up to it, tap 'Buy food', pick a dish. Each dish costs coins and gives stamina. The Thai, fish & chip
// and pub menus are the builder's (lib/engines/editor/editor.js MENUS): the first dish is always on, the others open once Kip has
// caught the fish and grown the crops they need (fish book S.fdex, crops S.cdex / basket, as in part 188-menu-unlocks).
// The tap point is the building's own spot with a wide reach, so it works from any side. ?nobizfood = off.
const BIZFOOD={on:!/[?&#]nobizfood\b/.test(location.search+location.hash)};
if(BIZFOOD.on){
  const SHOP={
    foodtruck:{n:'Taco Truck',ic:'🚚',m:[['Fish taco',8,18],['Beef burrito',12,26],['Corn chips & salsa',5,10]]},
    gelato:{n:'Gelato',ic:'🍨',m:[['Single scoop',5,10],['Double scoop in a waffle cone',8,16],['Mango sorbet',6,12]]},
    cafe:{n:'Seaside Cafe',ic:'☕',m:[['Flat white',5,8],['Banana bread',6,14],['Smashed avo toast',12,28]]},
    restaurant:{n:'Bay Kitchen',ic:'🍽️',m:[['Garden salad',10,20],['Grilled fish & greens',18,40],['Roast lamb plate',22,48]]},
    thai:{n:'Baan Kip Thai',ic:'🍜',menu:'thai'},fishchips:{n:'Salty Seagull',ic:'🐟',menu:'fishchips'},pub:{n:'The Old Jetty Hotel',ic:'🍺',menu:'pub'}};
  /* the builder's menus with a price and stamina per dish (same order and unlock rules as editor.js) */
  const MENUS={
    thai:[['Pad Thai',{},14,30],['Basil stir-fry',{c:['basil','chili']},14,30],['Tom yum fish soup',{c:['lgrass','chili'],f:['skippy']},18,38],['Garlic fried squid',{f:['squid']},16,34],['Stir-fried bok choy',{c:['bokchoy']},10,22],['Steamed snapper with lime',{f:['snapper'],c:['lemon','chili']},22,44],['Dragon fruit sticky rice',{c:['dragon']},10,22]],
    fishchips:[['Herring & chips',{},10,24],['Whiting & chips',{f:['whiting']},14,30],['Tailor burger',{f:['tailor'],c:['tom']},14,30],['Salt & pepper squid',{f:['squid'],c:['lemon']},15,32],['Dhufish fillet',{f:['dhufish'],c:['lemon']},22,44],['Pumpkin & avo salad',{c:['pump','avo']},10,22]],
    pub:[['Chicken parma',{},18,40],['Beer-battered bream',{f:['bream']},18,40],['Snapper & chips',{f:['snapper']},20,42],['Kingfish sashimi',{f:['kingfish'],c:['lemon']},22,40],['Roast pumpkin & olive salad',{c:['pump','olive']},14,28],['Fig & strawberry pavlova',{c:['fig','straw']},12,26]]};
  const has=(d,k)=>((d||{})[k]||0)>0;
  const dishOK=r=>{try{if(isGM())return true;}catch(e){}return(r.f||[]).every(k=>has(S.fdex,k))&&(r.c||[]).every(k=>has(S.cdex,k)||has(S.inv,k));};
  const need=r=>{const a=[];(r.f||[]).forEach(k=>{if(!has(S.fdex,k))a.push(((typeof FISH!=='undefined'&&FISH.find(f=>f.id===k))||{}).name||k);});(r.c||[]).forEach(k=>{if(!has(S.cdex,k)&&!has(S.inv,k))a.push((typeof CROPS!=='undefined'&&CROPS[k]&&CROPS[k].name)||k);});return a;};
  function dishes(t){const s=SHOP[t];if(s.m)return s.m.map(([n,p,st])=>({n,p,st,ok:true}));return MENUS[s.menu].map(([n,r,p,st])=>({n,p,st,ok:dishOK(r),need:need(r)}));}
  BIZFOOD.open=function(b){if(!running||overlay)return;const s=SHOP[b.t];const D=dishes(b.t);
    const opts=D.map((d,i)=>({id:'bf'+i,name:d.n,note:d.ok?'+'+d.st+' stamina':'',lock:d.ok?null:'Locked: catch or grow '+d.need.join(', '),fare:d.p,btn:'Buy',
      ride:()=>{try{eat(d.st,d.n);}catch(e){S.stamina=Math.min(100,(S.stamina||0)+d.st);}toast(s.ic+' '+d.n+', yum!',2);try{save();}catch(e){}}}));
    openTravel(s.ic+' '+s.n,'Pick something to eat',opts,'Food from the island’s own places. Catch fish and grow crops to open more dishes.');
    opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{
    if(VISIT||zoneOf(player.x)!=='island'||typeof IBMAP==='undefined')return T;}catch(e){return T;}
    try{if(!IBMAP.done||!IBMAP.doc)return T;(IBMAP.doc.biz||[]).forEach(b=>{if(!SHOP[b.t])return;const x=-38-b.x/.855,z=-.5+b.z/.855;
      if(Math.hypot(x-player.x,z-player.z)>6)return;const s=SHOP[b.t];T.push({x,z,r:4,label:s.ic+' '+s.n+' · buy food',act:()=>BIZFOOD.open(b)});});}catch(e){}
    return T;};
}
