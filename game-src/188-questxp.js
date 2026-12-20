/* Quest XP (Paul, 20 Dec 2026: 'quest XP ให้ขึ้นประมาณ 30-50% ของ exp ใน level quest นั้นๆ'): an adventurer quest gives 40% of the battle
   XP needed at the quest's own level, once per save. The XP goes into the battle save (live session through __BREWXP, else S.fernRun)
   and, when signed in, to the account through RPC qc_battle_quest (server table qc_battle_quest_xp holds the same levels; it pays once
   per account). window.__QXP: grant(id) -> xp given (0 if already), xpFor(id), Q. */
(function(){
  const Q={bw01:[1,.5],adv_guardian:[8,.4],adv_ranger:[15,.4],adv_tide:[22,.4],st_plains:[34,.4],st_digs:[43,.4],st_gale:[41,.4],st_coral:[47,.4],st_hero:[45,.5]};
  const need=l=>Math.round((60+10*l+.4*l*l)*(1+l/5)*(1+Math.max(0,l-26)/24));
  const xpFor=id=>Q[id]?Math.round(need(Q[id][0])*Q[id][1]):0;
  function local(n){
    try{if(window.__BREWXP)return window.__BREWXP(n);}catch(e){}
    const d=S.fernRun=S.fernRun||{lv:1,xp:0,bag:[0,0,0,0],campaign:{}};d.lv=d.lv||1;d.xp=(d.xp||0)+n;
    while(d.lv<50&&d.xp>=need(d.lv)){d.xp-=need(d.lv);d.lv++;}if(d.lv>=50){d.lv=50;d.xp=0;}return {lv:d.lv,xp:d.xp};
  }
  function grant(id){
    const n=xpFor(id);if(!n)return 0;S.qxp=S.qxp||{};if(S.qxp[id])return 0;S.qxp[id]=Date.now();
    local(n);try{save();}catch(e){}
    try{if(typeof AUTH!=='undefined'&&AUTH.s&&!window.__nobattleserver)acRpc('qc_battle_quest',{p_quest:id}).then(r=>{window.__lastQxp=r;}).catch(e=>{window.__lastQxp={ok:false,err:String(e)};});}catch(e){}
    return n;
  }
  /* BW01 (the Brewmaster trial) has no finish hook of its own: pay when it reaches its last stage */
  setInterval(()=>{try{if(typeof S==='undefined'||!S||typeof BW01==='undefined')return;if(BW01.stage&&BW01.stage()>=9&&!(S.qxp&&S.qxp.bw01)){const x=grant('bw01');if(x&&typeof toast==='function')toast('✨ +'+x+' battle XP · Brewmaster trial');}}catch(e){}},2000);
  window.__QXP={grant,xpFor,Q};
})();
