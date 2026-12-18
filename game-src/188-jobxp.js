// ---------- Leisure job levels: Fisher, Carpenter, Camper (Paul, 19 Dec 2026: 'สร้างระบบ level ของ fisher, carpenter, camper') ----------
// One XP table `S.jobs` {fish, wood, camp, seen}. Level 1-20, `need(lv)` XP to go from lv to lv+1.
// Fisher: every catch (rarity and first-of-a-kind bonus). Carpenter: Timber Town work (calls JOBXP.add('wood',n) from part 188-timbertown).
// Camper: every Serpentine camp activity counted from `S.campfun` / `S.campBbq` (a 2 s check, so no camp code is touched).
// Old saves start with XP worked out from what they already did. The Battle Journal's Job tab reads JOBXP.rows(). ?nojobxp = off.
const JOBXP=(()=>{
  const MAX=20,NAMES={fish:'Fisher',wood:'Carpenter',camp:'Camper'},ICON={fish:'🎣',wood:'🪵',camp:'🏕️'};
  const need=lv=>30+15*(lv-1);
  const J=()=>{const s=S.jobs;if(!s||typeof s!=='object'){S.jobs={fish:null,wood:null,camp:null,seen:{}};}return S.jobs;};
  const n=o=>Object.values(o||{}).filter(Boolean).length;
  const campRaw=()=>{const c=S.campfun||{};return {swims:c.swims||0,raids:c.raids||0,golden:c.golden||0,wishes:c.wishes||0,bbq:(S.campBbqTotal||0)};};
  const campXp=r=>r.swims*8+r.raids*15+r.golden*10+r.wishes*3+r.bbq*6;
  function seed(k){/* XP from what the player already did */
    try{if(k==='fish')return Object.values(S.fdex||{}).reduce((a,b)=>a+(b|0)*4,0);
      if(k==='wood')return n(S.tt&&S.tt.done)*40;
      if(k==='camp'){const r=campRaw();S.jobs.seen=Object.assign(S.jobs.seen||{},r);return campXp(r);}}catch(e){}
    return 0;}
  function xp(k){const j=J();if(j[k]==null)j[k]=seed(k);return j[k];}
  function lvOf(total){let lv=1,t=total;while(lv<MAX&&t>=need(lv)){t-=need(lv);lv++;}return {lv,cur:lv>=MAX?need(MAX-1):t,max:lv>=MAX?need(MAX-1):need(lv),cap:lv>=MAX};}
  function add(k,amount,quiet){if(!NAMES[k]||!(amount>0))return;const before=lvOf(xp(k)).lv;S.jobs[k]+=amount;const after=lvOf(S.jobs[k]).lv;
    if(after>before&&!quiet){try{toast(ICON[k]+' '+NAMES[k]+' level '+after+'!',3.2);}catch(e){}}}
  function tickCamp(){try{if(typeof S==='undefined'||!S||!S.inv)return;const j=J();const had=j.seen&&Object.keys(j.seen).length;
    if(j.camp==null){xp('camp');return;}
    const r=campRaw(),s=j.seen=j.seen||{};let gain=0;
    gain+=Math.max(0,r.swims-(s.swims||0))*8+Math.max(0,r.raids-(s.raids||0))*15+Math.max(0,r.golden-(s.golden||0))*10+Math.max(0,r.wishes-(s.wishes||0))*3;
    const b=S.campBbq;if(b&&b.d===(typeof RDAY==='function'?RDAY():b.d)){const last=s.bbqDay===b.d?(s.bbqN||0):0;if(b.n>last){S.campBbqTotal=(S.campBbqTotal||0)+(b.n-last);gain+=(b.n-last)*6;}s.bbqDay=b.d;s.bbqN=b.n;}
    r.bbq=S.campBbqTotal||0;Object.assign(s,{swims:r.swims,raids:r.raids,golden:r.golden,wishes:r.wishes,bbq:r.bbq});
    if(gain>0)add('camp',gain);}catch(e){}}
  function rows(){const out=[];for(const k of ['fish','wood','camp']){const t=xp(k),L=lvOf(t);out.push({key:k,name:NAMES[k],icon:k,lv:L.lv,cur:L.cur,max:L.max,unit:'XP',cap:L.cap});}return out;}
  if(!/[?&#]nojobxp\b/.test(location.search+location.hash)){
    /* Fisher: each catch */
    try{const _ef=endFishing;endFishing=function(ok){const g=fishG,seenBefore=g&&g.f&&S.fdex?(S.fdex[g.f.id]||0):0;const r=_ef.apply(this,arguments);
      try{if(ok&&g&&g.f){const f=g.f;const base=f.junk?1:[0,3,5,8,12,16][Math.min(5,f.r|0)]||3;add('fish',base+(!f.junk&&!seenBefore?10:0));}}catch(e){}return r;};}catch(e){console.warn('jobxp fish',e);}
    setInterval(tickCamp,2000);}
  return {MAX,need,xp,add,lvOf,rows,tickCamp,NAMES};
})();
window.JOBXP=JOBXP;
