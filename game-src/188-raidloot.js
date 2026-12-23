// ---------- Raid rewards into the account (Paul, 23 Dec 2026: 'ทำเลย'; WO-9 step 2) ----------
// Server: supabase/qc_raid.sql (qc_raid_start on entering the arena, qc_raid_finish on the result, qc_raid_me for the totals). The server keeps the
// clock, rolls every reward and answers a repeated request with the same loot, so nothing is paid twice. raid.js calls start()/finish().
// Moon silk + Raid tokens live on the server; the weapon lands in qc_battle_gear (Inventory > Gear), the card in the album; coins are added to the
// save here, once per run id (S.raidPaid). A result that could not be sent waits in localStorage qc-raid-pend and is sent again (2 days).
// ?noraidloot = off for the visit (nothing is sent). QA: window.__RAIDLOOT.
const RAIDLOOT={me:null,run:null};
window.__RAIDLOOT=RAIDLOOT;
(()=>{const off=/[?&#]noraidloot\b/.test(location.search+location.hash),KEY='qc-raid-pend';
  const uid=()=>{try{return AUTH&&AUTH.user&&AUTH.user.id||null;}catch(e){return null;}};
  const uuid=()=>{try{if(crypto.randomUUID)return crypto.randomUUID();}catch(e){}const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);};
  const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
  const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-10)));}catch(e){}};
  const drop=id=>store(load().filter(p=>p.run!==id));
  RAIDLOOT.pending=load;
  RAIDLOOT.refresh=async()=>{try{if(off||!uid())return null;const j=await acRpc('qc_raid_me');if(j)RAIDLOOT.me=j;return j;}catch(e){return null;}};
  /* a new fight: {raid,mode,job,party}; the answer is kept as a promise so finish() can wait for it */
  RAIDLOOT.start=c=>{const run={id:uuid(),u:uid()};RAIDLOOT.run=run;
    run.p=(off||!run.u)?Promise.resolve({ok:false,reason:'signin'}):acRpc('qc_raid_start',{p_run:run.id,p_raid:c.raid||'silkarena',p_mode:c.mode||'Normal',p_job:c.job|0,p_party:c.party|0}).then(j=>j||{ok:false,reason:'server'},()=>({ok:false,reason:'server'}));
    return run.p;};
  function pay(id,j){const L=j.loot;if(!L||!j.rewarded)return;
    try{S.raidPaid=S.raidPaid||[];if(!S.raidPaid.includes(id)){S.raidPaid.push(id);S.raidPaid=S.raidPaid.slice(-30);S.coins=(S.coins||0)+(L.coins|0);save();}}catch(e){}
    try{if(L.gear)__GEAR.refresh();}catch(e){}try{if(L.card)__CARDS.refresh();}catch(e){}}
  async function send(p){const j=await acRpc('qc_raid_finish',{p_run:p.run,p_win:!!p.win,p_seconds:p.s|0,p_downs:p.d|0});
    if(j&&(j.ok||['run','old','too fast'].includes(j.reason)))drop(p.run);
    if(j&&j.ok){if(j.me)RAIDLOOT.me=j.me;pay(p.run,j);}return j;}
  /* r = core.result {win,time,downs}; answers {state:'ok'|'cap'|'signin'|'level'|'boss'|'retry'|'no', loot} */
  RAIDLOOT.finish=async r=>{const run=RAIDLOOT.run;RAIDLOOT.run=null;if(!run)return{state:'no'};const st=await run.p;
    if(!st.ok)return{state:['signin','level','boss'].includes(st.reason)?st.reason:'no'};
    const p={run:run.id,u:run.u,win:!!r.win,s:Math.round(r.time||0),d:r.downs|0,t:Date.now()};if(p.win)store(load().concat(p));
    try{const j=await send(p);if(j&&j.ok)return{state:j.rewarded?'ok':'cap',loot:j.loot};return{state:'no'};}catch(e){return{state:p.win?'retry':'no'};}};
  let busy=false;
  setInterval(async()=>{if(busy||off||!running||RAIDLOOT.run)return;const u=uid(),a=load();if(!u||!a.length)return;busy=true;
    try{for(const p of a){if(Date.now()-p.t>1728e5){drop(p.run);continue;}if(p.u!==u||Date.now()-p.t<15000)continue;const j=await send(p);if(j&&j.ok&&j.rewarded&&!j.dup)toast('🕸️ Raid rewards saved to your account',2.6);}}catch(e){}busy=false;},20000);
})();
