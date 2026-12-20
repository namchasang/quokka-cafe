/* Beta window (Paul, 20 Dec 2026). Server: supabase/qc_beta.sql + qc_beta2.sql. Config row qc_beta_cfg (mode off/list/all + dates) is set from the
   GM Console (gm.html). RPC qc_beta_claim(): in mode 'all' every signed-in player between the dates gets 300 gems once per account; emails in
   qc_beta also get the cars and Kip's home styles (full pack). This part, once per save (S.betaGift), adds 5,000 coins, a camper van (like the
   Garage's coin van) and the Deco Kit piece 'betabadge'. After the window closes, new players get nothing more; what they got stays.
   window.__BETA.on = tester (qc_is_beta: list or GM), kept for beta-only features. ?nobeta = off. QA: __BETA.check(). */
(function(){
  const COINS=5000;let on=false,busy=false,lastTry=0,done=false;
  const B=window.__BETA={get on(){return on;},get done(){return done;},check:()=>run(true),COINS};
  function pack(j){
    S.betaGift=S.betaGift||0;
    if(S.betaGift)return false;
    S.betaGift=1;S.coins=(S.coins||0)+COINS;
    S.cafeOwn=S.cafeOwn||{};S.cafeOwn.betabadge=1;S.cafeInv=S.cafeInv||{};S.cafeInv.betabadge=(S.cafeInv.betabadge||0)+1;
    let van=false;
    try{const own=window.GAR&&GAR.ownsVan?GAR.ownsVan():!!((S.cars&&S.cars.camper)||(S.garage&&S.garage.van));
      if(!own){S.garage=S.garage||{};S.garage.van=1;S.cars=S.cars||{retro:1};S.cars.camper=1;S.camper=S.camper||{at:'fre'};van=true;}}catch(e){}
    try{toast('\uD83C\uDF81 Beta Tester Pack: +300 gems, +'+COINS+' coins'+(van?', a camper van':'')+', Beta badge'+(j&&j.listed?', cars and Kip\u2019s home styles':''),7);}catch(e){}
    try{save&&save();}catch(e){}
    return true;}
  async function run(force){
    if(busy||(done&&!force)||!running||/[?&#]nobeta\b/.test(location.search+location.hash))return;
    if(typeof AUTH==='undefined'||!AUTH.s||!AUTH.user)return;
    const now=Date.now();if(!force&&now-lastTry<60000)return;lastTry=now;busy=true;
    try{
      const j=await acRpc('qc_beta_claim');
      if(j&&j.ok){
        done=true;
        if(j.first||j.full_first)try{await authRefreshMe();}catch(e){}
        if(!S.betaGift)pack(j);
        try{on=(await acRpc('qc_is_beta'))===true;}catch(e){}}
      else if(j&&j.reason==='closed'){done=true;
        try{on=(await acRpc('qc_is_beta'))===true;}catch(e){}}}
    catch(e){}
    busy=false;}
  setInterval(()=>{try{run(false);}catch(e){}},5000);
})();
