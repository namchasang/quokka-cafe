/* Close beta (Paul, 20 Dec 2026: รายชื่ออีเมลใน Supabase; แจก gem, รถ, ชุดบ้าน the shed, beta badge, เงิน). Server list qc_beta
   (supabase/qc_beta.sql, RPCs qc_is_beta / qc_beta_claim). A signed-in tester gets the Beta Tester Pack once: the server adds gems + owned
   cars + house sets; this part adds 5,000 coins and the Deco Kit piece 'betabadge' once per save (S.betaGift). window.__BETA.on = tester
   (opens beta-only features such as the job quests). ?nobeta = off. QA: __BETA.check(). */
(function(){
  const COINS=5000;let on=false,busy=false,lastTry=0;
  const B=window.__BETA={get on(){return on;},check:()=>run(true),COINS};
  function pack(first){
    S.betaGift=S.betaGift||0;
    if(S.betaGift)return false;
    S.betaGift=1;S.coins=(S.coins||0)+COINS;
    S.cafeOwn=S.cafeOwn||{};S.cafeOwn.betabadge=1;S.cafeInv=S.cafeInv||{};S.cafeInv.betabadge=(S.cafeInv.betabadge||0)+1;
    try{toast('\uD83C\uDF81 Beta Tester Pack: +'+COINS+' coins, Beta badge, 300 gems, cars and Kip\u2019s home styles',6);}catch(e){}
    try{save&&save();}catch(e){}
    return true;}
  async function run(force){
    if(busy||!running||/[?&#]nobeta\b/.test(location.search+location.hash))return;
    if(typeof AUTH==='undefined'||!AUTH.s||!AUTH.user)return;
    const now=Date.now();if(!force&&now-lastTry<60000)return;lastTry=now;busy=true;
    try{
      on=(await acRpc('qc_is_beta'))===true;
      if(on){
        const j=await acRpc('qc_beta_claim');
        if(j&&j.ok){
          if(j.first)try{await authRefreshMe();}catch(e){}
          if(!S.betaGift)pack(j.first);}}
    }catch(e){}
    busy=false;}
  setInterval(()=>{try{if(!on)run(false);}catch(e){}},5000);
})();
