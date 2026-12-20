// ---------- Battle gear drops, round 1 (Paul, 20 Dec 2026: 'เริ่มรอบแรก (มอนสเตอร์ดรอปอุปกรณ์ Common และบอสดรอป Rare) เป็น Look Lab สำหรับ GM') ----------
// The server rolls every item inside qc_battle_kill (supabase/qc_gear.sql): ordinary 3% / elite 10% Common, boss 35% Rare, item level = monster level,
// none when Kip is 6+ levels above; GM accounts only (qc_gear_open) until Paul says 'ขึ้นเกมได้'. This part only lists them (qc_gear_list),
// lets Kip wear one per slot (S.gearEq {slot:id}, rides the cloud save) and adds the worn items' stats to the card bonus scene.js reads
// (window.__GEARCB, same keys as __CARDS.bonus: atk hp regen heal speed cdr taken cost). Only items the server lists count.
// Battle Journal: Equipment page, under the slot picker (scene.js calls __GEAR.mount). Drop box: __GEAR.drop(item) from the kill answer.
// Look Lab: GEAR_LIVE=false = GM or ?gear; ?nogear = off. Round 2 (lock, sell, salvage, upgrade, Flint) is below. Job weapons are not built.
var GEAR_LIVE=true;/* live 20 Dec 2026, Paul: 'ขึ้นเกมได้: gear' (server qc_gear_open() = true) */
const GEAR={on:!/[?&#]nogear\b/.test(location.search+location.hash),list:[],t:0};
window.__GEAR=GEAR;
if(GEAR.on)(()=>{try{
  const SLOTS=['cup','hat','apron','boots','charm','ring'];          /* = the journal's kit order: Cup, Hat, Apron, Boots, Charm, Ring */
  const CAP={atk:.3,hp:.25,taken:.2,speed:.12,regen:.3,heal:.2,cdr:.1,cost:.15};
  const LBL={atk:'Attack',hp:'Max HP',taken:'Damage taken −',speed:'Speed',regen:'Stamina regen',heal:'Heal',cdr:'Cooldown −',cost:'Skill cost −'};
  const RC={common:['#9a8a70','★','Common'],medium:['#3f86c9','★★','Medium'],rare:['#d98a1c','★★★','Rare']};
  const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  GEAR.ready=()=>{try{return running&&!VISIT&&(GEAR_LIVE||isGM()||/[?&#]gear\b/.test(location.search+location.hash));}catch(e){return false;}};
  const eq=()=>{try{return S.gearEq=S.gearEq||{};}catch(e){return {};}};
  GEAR.refresh=async function(){try{if(!GEAR.ready()||!AUTH||!AUTH.user)return;const j=await acRpc('qc_gear_list');if(Array.isArray(j)){GEAR.list=j;GEAR.t=Date.now();GEAR.bc=0;}}catch(e){}};
  const byId=id=>GEAR.list.find(g=>g.id===id);
  /* sum of worn items (each slot once), capped per stat */
  GEAR.bonus=function(){const o={};if(!GEAR.ready())return o;const E=eq();
    for(const sl of SLOTS){const g=byId(E[sl]);if(!g||g.slot!==sl)continue;for(const k in g.stats)o[k]=(o[k]||0)+(+g.stats[k]||0);}
    for(const k in o)o[k]=Math.min(CAP[k]||.1,o[k]);return o;};
  /* cards + gear, cached half a second (scene.js calls this many times a frame) */
  let cache=null,cacheT=0;
  window.__GEARCB=function(){const now=performance.now();if(cache&&now-cacheT<500)return cache;
    const c=(window.__CARDS&&__CARDS.bonus&&__CARDS.bonus())||{},g=GEAR.bonus(),o=Object.assign({},c);
    for(const k in g)o[k]=(o[k]||0)+g[k];cache=o;cacheT=now;return o;};
  const statTxt=st=>Object.keys(st||{}).map(k=>(LBL[k]||k)+' '+(Math.round(st[k]*1000)/10)+'%').join(' · ');
  /* one text node per stat so the page translator can match 'Attack #%' etc. */
  const statHtml=st=>Object.keys(st||{}).map(k=>'<span>'+esc((LBL[k]||k)+' '+(Math.round(st[k]*1000)/10)+'%')+'</span>').join('<span> · </span>');
  /* Round 2 (Paul, 20 Dec 2026: 'ทำทั้ง 1,2,3 เลย'): lock, sell, salvage into materials, upgrade +1..+5 (supabase/qc_gear2.sql).
     Tap an item = pick it; the bar under it wears / locks / upgrades / salvages / sells. Rare items, salvage and sell ask for a second tap.
     Coins from a sale are answered by the server (the row is deleted first, so nothing is paid twice) and added to S.coins here. */
  GEAR.mats={scrap:0,shard:0};GEAR.sel=null;let armed=null,busy=false;
  GEAR.refreshMats=async function(){try{const j=await acRpc('qc_gear_mats');if(j&&typeof j==='object')GEAR.mats=j;}catch(e){}};
  const worn=()=>{const E=eq(),o={};for(const k in E)if(E[k])o[E[k]]=1;return o;};
  const upCost=n=>({scrap:2*n,shard:Math.max(0,n-2)});
  GEAR.sellable=(f)=>{const W=worn();return GEAR.list.filter(g=>!g.locked&&!W[g.id]&&(!f||f(g)));};
  async function call(fn,args){if(busy)return null;busy=true;try{return await acRpc(fn,args);}catch(e){toast('Could not reach the server, try again',2);return null;}finally{busy=false;}}
  GEAR.sell=async function(ids){ids=ids.filter(id=>{const g=byId(id);return g&&!g.locked&&!worn()[id];});if(!ids.length)return 0;
    const r=await call('qc_gear_sell',{p_ids:ids});if(!r||!r.ok){toast('Nothing was sold',1.8);return 0;}
    S.coins=(S.coins||0)+(r.coins|0);try{save();}catch(e){}GEAR.list=GEAR.list.filter(g=>!ids.includes(g.id));cache=null;
    toast('💰 Sold '+r.sold+' · +'+r.coins+' coins',2.2);return r.coins;};
  GEAR.salvage=async function(ids){ids=ids.filter(id=>{const g=byId(id);return g&&!g.locked&&!worn()[id];});if(!ids.length)return null;
    const r=await call('qc_gear_salvage',{p_ids:ids});if(!r||!r.ok){toast('Nothing was salvaged',1.8);return null;}
    if(r.mats)GEAR.mats=r.mats;GEAR.list=GEAR.list.filter(g=>!ids.includes(g.id));cache=null;
    toast('♻️ +'+r.scrap+' scrap'+(r.shard?' · +'+r.shard+' golden shard':''),2.2);return r;};
  GEAR.upgrade=async function(id){const r=await call('qc_gear_upgrade',{p_id:id});if(!r)return null;if(r.mats)GEAR.mats=r.mats;
    if(!r.ok){toast(r.why==='max'?'Already +5':r.why==='mats'?'Needs '+r.scrap+' scrap'+(r.shard?' and '+r.shard+' golden shard':''):'Could not upgrade',2.2);return null;}
    const i=GEAR.list.findIndex(g=>g.id===id);if(i>=0)GEAR.list[i]=r.item;cache=null;toast('⬆ '+r.item.name+' +'+r.item.up,2);return r.item;};
  GEAR.lock=async function(id){const g=byId(id);if(!g)return;const r=await call('qc_gear_lock',{p_id:id,p_on:!g.locked});if(r&&r.ok){g.locked=!g.locked;}};
  const nm=g=>esc(g.name)+(g.up?' +'+g.up:'');
  const btn=(id,lab,bg,dis)=>'<button type="button" data-gact="'+id+'" '+(dis?'disabled ':'')+'style="flex:1 1 30%;min-width:84px;margin:3px;padding:7px 6px;border:0;border-radius:10px;background:'+(dis?'#d8cdb8':bg)+';color:'+(dis?'#8a7a66':'#fff')+';font:700 13px Kanit,system-ui;cursor:'+(dis?'default':'pointer')+'">'+lab+'</button>';
  function actBar(g){const on=eq()[g.slot]===g.id,n=(g.up|0)+1,c=upCost(n),M=GEAR.mats,canUp=g.up<5&&M.scrap>=c.scrap&&M.shard>=c.shard,blocked=g.locked||on;
    const tag=k=>armed&&armed.id===g.id&&armed.k===k;
    return '<div class="gearAct" style="display:flex;flex-wrap:wrap;margin:2px 0 8px;padding:6px;border-radius:12px;background:#f3e6c8">'+
      btn('wear',on?'Take off':'Wear','#3f7a4a')+btn('lock',g.locked?'🔓 Unlock':'🔒 Lock','#7a6a4a')+
      btn('up',g.up>=5?'⬆ Max +5':'⬆ +'+n+' · '+c.scrap+'🔩'+(c.shard?' '+c.shard+'✨':''),'#3f6fa8',!canUp)+
      btn('salv',tag('salv')?'Tap again ♻️':'♻️ Salvage','#8a5a2a',blocked)+btn('sell',tag('sell')?'Tap again 💰':'💰 Sell · '+(g.price|0)+'c','#c8741c',blocked)+
      (blocked?'<small style="width:100%;margin:2px 4px;color:#7a5a3a">'+(on?'Take it off first to sell or salvage.':'Locked: unlock to sell or salvage.')+'</small>':'')+'</div>';}
  async function doAct(k,g,rerender){
    if(k==='wear'){const E=eq();E[g.slot]=E[g.slot]===g.id?null:g.id;cache=null;try{save();}catch(e){}}
    else if(k==='lock')await GEAR.lock(g.id);
    else if(k==='up')await GEAR.upgrade(g.id);
    else if(k==='salv'||k==='sell'){if(!(armed&&armed.id===g.id&&armed.k===k)){armed={id:g.id,k};setTimeout(()=>{if(armed&&armed.id===g.id&&armed.k===k){armed=null;try{rerender();}catch(e){}}},3500);}
      else{armed=null;if(k==='sell')await GEAR.sell([g.id]);else await GEAR.salvage([g.id]);GEAR.sel=null;}}
    try{rerender&&rerender();}catch(e){}}
  /* Equipment page panel: items for the picked slot */
  GEAR.mount=function(host,slotIdx,rerender){try{
    if(!host||!GEAR.ready())return;
    if(GEAR.invOn&&GEAR.invOn())return GEAR.mount2(host,slotIdx,rerender);/* Look Lab ?gearinv: pick-and-compare, managing moves to Inventory › Gear */
    if(Date.now()-GEAR.t>60000){GEAR.t=Date.now();Promise.all([GEAR.refresh(),GEAR.refreshMats()]).then(()=>{try{rerender&&rerender();}catch(e){}});}
    const sl=SLOTS[slotIdx]||'cup',E=eq(),items=GEAR.list.filter(g=>g.slot===sl).sort((a,b)=>(b.rarity==='rare')-(a.rarity==='rare')||b.lv-a.lv||(b.up|0)-(a.up|0));
    const box=document.createElement('div');box.className='gearFound';box.style.cssText='margin-top:10px;border-top:2px dashed #d9b98a;padding-top:8px';
    let h='<h3 style="margin:2px 0 4px">Found gear'+(GEAR_LIVE?'':' <small style="font-weight:600;color:#a06a2a">· Look Lab</small>')+'</h3>';
    h+='<small style="display:block;margin-bottom:4px"><span>🔩 Scrap '+(GEAR.mats.scrap|0)+' · ✨ Golden shard '+(GEAR.mats.shard|0)+'</span><br><span>Tap an item to wear, lock, upgrade, salvage or sell it.</span></small>';
    if(!(AUTH&&AUTH.user))h+='<small>Sign in with Google: monsters drop gear into your account.</small>';
    else if(!items.length)h+='<small>Nothing found for this slot yet. Ordinary monsters drop Common gear sometimes, bosses drop Rare.</small>';
    items.slice(0,30).forEach(g=>{const r=RC[g.rarity]||RC.common,on=E[sl]===g.id,pick=GEAR.sel===g.id;
      h+='<button class="wear'+(on?' picked':'')+'" data-gearid="'+g.id+'" style="border:3px solid '+r[0]+';border-radius:12px;margin:4px 0;width:100%;text-align:left;'+(pick?'outline:3px solid #3f6fa8;':'')+'"><div><span style="color:'+r[0]+';font-weight:800;letter-spacing:1px">'+r[1]+'</span> '+nm(g)+'<span> · Lv '+g.lv+'</span>'+(on?' ✓':'')+(g.locked?' 🔒':'')+'<small><span>'+r[2]+'</span><span> · </span>'+statHtml(g.stats)+'</small></div></button>';
      if(pick)h+=actBar(g);});
    const cs=GEAR.sellable(g=>g.rarity==='common'),cc=cs.reduce((a,g)=>a+(g.price|0),0);
    if(cs.length)h+='<div style="display:flex;flex-wrap:wrap;margin-top:6px">'+btn('allsell',armed&&armed.k==='allsell'?'Tap again 💰':'💰 Sell all Common · '+cs.length+' · '+cc+'c','#c8741c')+btn('allsalv',armed&&armed.k==='allsalv'?'Tap again ♻️':'♻️ Salvage all Common · '+cs.length,'#8a5a2a')+'</div><small style="display:block">Worn and locked items are kept. All slots count.</small>';
    const b=GEAR.bonus(),bt=statTxt(b);
    h+='<small style="display:block;margin-top:6px"><span>Worn gear:</span> '+(bt?statHtml(b):'<span>none</span>')+'</small>';
    box.innerHTML=h;host.appendChild(box);
    /* the journal lives in a shadow root: translate the panel here (part 005 trWalk) */
    try{if(typeof LANG!=='undefined'&&LANG!=='en'&&typeof trWalk==='function')trWalk(box);}catch(e){}
    box.querySelectorAll('[data-gearid]').forEach(el=>el.onclick=ev=>{ev.stopPropagation();const id=+el.dataset.gearid;GEAR.sel=GEAR.sel===id?null:id;armed=null;try{rerender&&rerender();}catch(e){}});
    box.querySelectorAll('[data-gact]').forEach(el=>el.onclick=async ev=>{ev.stopPropagation();const k=el.dataset.gact;
      if(k==='allsell'||k==='allsalv'){if(!(armed&&armed.k===k)){armed={k};try{rerender();}catch(e){}return;}armed=null;const ids=GEAR.sellable(g=>g.rarity==='common').map(g=>g.id);
        if(k==='allsell')await GEAR.sell(ids);else await GEAR.salvage(ids);try{rerender();}catch(e){}return;}
      const g=byId(GEAR.sel);if(g)await doAct(k,g,rerender);});
  }catch(e){console.warn('gear panel',e);}};
  /* Flint the numbat buys gear in the Fern Falls pub (contract section 10): one window for every slot */
  GEAR.shop=async function(){try{if(!GEAR.ready()){say([{who:'Flint',text:'Gear trading opens soon. Come back when the guild says so!'}]);return;}
    await Promise.all([GEAR.refresh(),GEAR.refreshMats()]);
    const old=document.getElementById('flintOv');if(old)old.remove();overlay='flint';
    const o=document.createElement('div');o.id='flintOv';o.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(30,20,10,.4)';
    const close=()=>{o.remove();if(overlay==='flint')overlay=null;};
    const draw=()=>{const W=worn(),L=GEAR.list.slice().sort((a,b)=>(a.rarity==='rare')-(b.rarity==='rare')||a.lv-b.lv),sel=GEAR.sellable(),sc=GEAR.sellable(g=>g.rarity==='common');
      const rows=L.map(g=>{const r=RC[g.rarity]||RC.common,keep=g.locked||W[g.id],ar=armed&&armed.id===g.id&&armed.k==='fs';
        return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0;padding:6px 8px;border:2px solid '+r[0]+';border-radius:10px;background:#fffaf0"><span style="color:'+r[0]+';font-weight:800">'+r[1]+'</span><span style="flex:1">'+nm(g)+' · Lv '+g.lv+(W[g.id]?' · <span>worn</span>':'')+(g.locked?' 🔒':'')+'</span>'+
          (keep?'<small style="opacity:.7">kept</small>':'<button type="button" data-fs="'+g.id+'" style="border:0;border-radius:9px;padding:6px 10px;background:#c8741c;color:#fff;font:700 13px system-ui;cursor:pointer">'+(ar?'Tap again':'Sell '+(g.price|0)+'c')+'</button>')+'</div>';}).join('');
      o.innerHTML='<div style="width:min(440px,94vw);max-height:86vh;display:flex;flex-direction:column;background:#fbf4e4;border:3px solid #6a4024;border-radius:18px;padding:14px 16px;box-shadow:0 8px 24px #0006;font:14px system-ui;color:#3a2614">'+
        '<div style="font:800 17px system-ui">⚒️ Flint · Gear trader</div><div style="opacity:.8;margin:2px 0 6px">I buy any gear you don’t wear. Worn and locked pieces stay with you. You have '+(S.coins|0)+' coins.</div>'+
        '<div style="overflow:auto;flex:1;scrollbar-width:none">'+(rows||'<div style="opacity:.7">No gear yet. Monsters drop it.</div>')+'</div>'+
        (sc.length?'<button type="button" id="fsAll" style="margin-top:8px;padding:9px;border:0;border-radius:12px;background:#c8741c;color:#fff;font:700 14px system-ui;cursor:pointer">'+(armed&&armed.k==='fsAll'?'Tap again to sell':'💰 Sell all Common · '+sc.length+' · '+sc.reduce((a,g)=>a+(g.price|0),0)+'c')+'</button>':'')+
        '<button type="button" id="fsX" style="margin-top:8px;padding:9px;border:0;border-radius:12px;background:#c8b08a;color:#3a2410;font:700 14px system-ui;cursor:pointer">Done</button></div>';
      o.querySelector('#fsX').onclick=close;
      const all=o.querySelector('#fsAll');if(all)all.onclick=async()=>{if(!(armed&&armed.k==='fsAll')){armed={k:'fsAll'};draw();return;}armed=null;await GEAR.sell(GEAR.sellable(g=>g.rarity==='common').map(g=>g.id));draw();};
      o.querySelectorAll('[data-fs]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.fs,g=byId(id);if(!g)return;
        if(!(armed&&armed.id===id&&armed.k==='fs')){armed={id,k:'fs'};draw();return;}armed=null;await GEAR.sell([id]);draw();});};
    o.addEventListener('click',e=>{if(e.target===o)close();});document.body.appendChild(o);draw();
  }catch(e){console.warn('flint',e);}};
  /* ---------- Gear in the Inventory + compare on Job Gear (Paul, 20 Dec 2026: 'ok' to the AA-style plan; Look Lab ?gearinv, remembered qc-gearinv,
     ?nogearinv clears; GEARINV_LIVE). Inventory › Gear = the bag: slot / rarity chips, sort, new dot, multi-select sell or salvage, details with compare + Wear,
     Lock, Upgrade, Salvage, Sell. Job Gear = pick a slot, each item shows ▲▼ against what is worn, tap = wear, '★ Wear best' fills every slot.
     scene.js asks GEAR.invOn() for the filter and calls GEAR.inv(grid, details, rerender, query) / GEAR.invClear(grid). */
  var GEARINV_LIVE=true;
  const INVQ=location.search+location.hash;try{if(/[?&#]nogearinv\b/.test(INVQ))localStorage.removeItem('qc-gearinv');else if(/[?&#]gearinv\b/.test(INVQ))localStorage.setItem('qc-gearinv','1');}catch(e){}
  GEAR.invOn=()=>{try{return GEAR.ready()&&(GEARINV_LIVE||localStorage.getItem('qc-gearinv')==='1');}catch(e){return false;}};
  const SVG=['M32 16H7Q9 39 20 39H29Q39 38 40 16H32ZM40 20Q54 20 47 29L38 31M10 44H42','M10 31Q-1 10 15 12Q25 -1 34 12Q53 10 41 31V43H10ZM10 32H41',
    'M17 6H33L36 16L44 22L42 45H8L6 22L14 16ZM16 27H34V36H16Z','M8 7H25V27L42 33Q49 36 45 44H7ZM8 14H25M9 38H45',
    'M25 10Q37 -1 37 12L31 17L44 28L25 46L6 28L20 15ZM15 28H35L25 39Z','M9 29A16 16 0 1 0 41 29A16 16 0 1 0 9 29M16 29A9 9 0 1 1 34 29A9 9 0 1 1 16 29M15 12L20 4H30L35 12L25 20Z'];
  const SLOTN=['Cup','Hat','Apron','Boots','Charm','Ring'];
  const ico=(g,sz)=>{const i=Math.max(0,SLOTS.indexOf(g.slot)),r=RC[g.rarity]||RC.common;
    return '<span style="display:grid;place-items:center;width:'+sz+'px;height:'+sz+'px;border-radius:9px;background:'+(g.rarity==='rare'?'radial-gradient(#ffe7a6,#d98a1c)':'radial-gradient(#fbf3df,#cdbb98)')+';border:3px solid '+r[0]+';box-shadow:inset 0 0 0 2px #fff6;position:relative"><svg viewBox="0 0 50 50" width="'+(sz*.7|0)+'" height="'+(sz*.7|0)+'"><path d="'+SVG[i]+'" fill="#fff8e8" stroke="#4a2c18" stroke-width="3" stroke-linejoin="round"/></svg></span>';};
  const W={atk:1,hp:.8,taken:1.2,speed:1,regen:.6,heal:.6,cdr:1,cost:.8};
  const score=g=>g?Object.keys(g.stats||{}).reduce((a,k)=>a+(W[k]||.5)*(+g.stats[k]||0),0):0;
  GEAR.score=score;
  const wornIn=sl=>byId(eq()[sl]);
  /* ▲▼ per stat against what is worn in that slot (one text node per stat, like statHtml) */
  const cmpHtml=g=>{const w=wornIn(g.slot);if(!w||w.id===g.id)return w&&w.id===g.id?'<span style="color:#3f7a4a;font-weight:800">✓ </span><span>worn</span>':'<span style="color:#3f7a4a;font-weight:800">▲ </span><span>slot is empty</span>';
    const ks=[...new Set(Object.keys(g.stats||{}).concat(Object.keys(w.stats||{})))];
    return ks.map(k=>{const d=Math.round(((+g.stats[k]||0)-(+w.stats[k]||0))*1000)/10;if(!d)return '';
      return '<span style="color:'+(d>0?'#2f7a3c':'#b8382c')+';font-weight:800">'+(d>0?'▲ ':'▼ ')+'</span><span>'+esc((LBL[k]||k)+' '+Math.abs(d)+'%')+'</span>';}).filter(Boolean).join('<span> · </span>')||'<span>same as worn</span>';};
  GEAR.cmpHtml=cmpHtml;
  /* new dot: ids above the first list's highest id that Kip has not opened yet */
  const seen=()=>{try{S.gearSeen=S.gearSeen||{};if(S.gearSeen.base==null)S.gearSeen.base=GEAR.list.reduce((a,g)=>Math.max(a,g.id),0);return S.gearSeen;}catch(e){return {base:1e12};}};
  const isNew=g=>{const z=seen();return g.id>z.base&&!z[g.id];};
  GEAR.newCount=()=>GEAR.list.filter(isNew).length;
  GEAR.wearBest=function(){const E=eq();let n=0;for(const sl of SLOTS){let b=null;for(const g of GEAR.list)if(g.slot===sl&&(!b||score(g)>score(b)))b=g;if(b&&E[sl]!==b.id){E[sl]=b.id;n++;}}
    cache=null;try{save();}catch(e){}toast(n?'★ Wore the best gear for '+n+' slots':'You already wear your best gear',2);return n;};
  const IV={slot:'all',rar:'all',sort:'new',sel:null,multi:false,pick:{}};GEAR.IV=IV;
  GEAR.invClear=function(grid){try{const r=grid&&grid.getRootNode&&grid.getRootNode();const c=r&&r.getElementById&&r.getElementById('gear-ctrl');if(c)c.remove();if(grid)grid.classList.remove('gear-grid');}catch(e){}};
  GEAR.inv=function(grid,det,rerender,query){try{
    if(!grid||!det)return;const root=grid.getRootNode();const q=(query||'').toLowerCase();const Wn=worn();
    if(Date.now()-GEAR.t>60000){GEAR.t=Date.now();Promise.all([GEAR.refresh(),GEAR.refreshMats()]).then(()=>{try{rerender();}catch(e){}});}
    let L=GEAR.list.filter(g=>(IV.slot==='all'||g.slot===IV.slot)&&(IV.rar==='all'||g.rarity===IV.rar)&&(!q||g.name.toLowerCase().includes(q)));
    L.sort(IV.sort==='lv'?(a,b)=>b.lv-a.lv||b.id-a.id:IV.sort==='power'?(a,b)=>score(b)-score(a):(a,b)=>b.id-a.id);
    if(!L.some(g=>g.id===IV.sel))IV.sel=L[0]?L[0].id:null;
    /* controls above the grid */
    let c=root.getElementById('gear-ctrl');if(!c){c=document.createElement('div');c.id='gear-ctrl';grid.parentNode.insertBefore(c,grid);}
    const chip=(k,v,t,on)=>'<button type="button" data-gc="'+k+'" data-gv="'+v+'" style="margin:2px;padding:4px 9px;border-radius:12px;border:2px solid '+(on?'#a35a1c':'#d3bb86')+';background:'+(on?'#f6d08a':'#fbf3df')+';color:#4a2c18;font:700 13px system-ui;cursor:pointer">'+t+'</button>';
    const sel=Object.keys(IV.pick).filter(id=>IV.pick[id]&&byId(+id)),selG=sel.map(id=>byId(+id)),selCoins=selG.reduce((a,g)=>a+(g.price|0),0);
    c.innerHTML='<div style="margin:0 0 6px">'+chip('slot','all','All',IV.slot==='all')+SLOTS.map((sl,i)=>chip('slot',sl,SLOTN[i],IV.slot===sl)).join('')+'</div>'+
      '<div style="margin:0 0 6px">'+chip('rar','all','Any rarity',IV.rar==='all')+chip('rar','common','★ Common',IV.rar==='common')+chip('rar','rare','★★★ Rare',IV.rar==='rare')+'<span style="display:inline-block;width:10px"></span>'+
      chip('sort','new','Newest',IV.sort==='new')+chip('sort','lv','Level',IV.sort==='lv')+chip('sort','power','Power',IV.sort==='power')+'</div>'+
      '<div style="margin:0 0 8px;display:flex;flex-wrap:wrap;align-items:center;gap:4px"><span style="font:700 13px system-ui;color:#4a2c18"><span>🔩 Scrap '+(GEAR.mats.scrap|0)+' · ✨ Golden shard '+(GEAR.mats.shard|0)+'</span></span>'+
      chip('multi',IV.multi?'0':'1',IV.multi?'✓ Done selecting':'☑ Select several',IV.multi)+chip('best','1','★ Wear best',false)+
      (IV.multi?chip('pickc','1','Select all Common',false)+chip('pickw','1','Select weaker than worn',false)+
        (sel.length?'<button type="button" data-gc="msell" style="margin:2px;padding:5px 10px;border:0;border-radius:10px;background:#c8741c;color:#fff;font:700 13px system-ui;cursor:pointer">'+(armed&&armed.k==='msell'?'Tap again 💰':'💰 Sell '+sel.length+' · '+selCoins+'c')+'</button><button type="button" data-gc="msalv" style="margin:2px;padding:5px 10px;border:0;border-radius:10px;background:#8a5a2a;color:#fff;font:700 13px system-ui;cursor:pointer">'+(armed&&armed.k==='msalv'?'Tap again ♻️':'♻️ Salvage '+sel.length)+'</button>':''):'')+'</div>';
    grid.classList.add('gear-grid');
    grid.innerHTML=L.length?L.map(g=>{const on=!!Wn[g.id],pk=IV.multi&&IV.pick[g.id];
      return '<button type="button" class="inventory-tile'+(g.id===IV.sel&&!IV.multi?' picked':'')+'" data-gid="'+g.id+'" style="position:relative;display:grid;justify-items:center;gap:2px;padding-bottom:8px;'+(pk?'outline:3px solid #3f6fa8;border-radius:10px;':g.id===IV.sel&&!IV.multi?'outline:3px solid #e8a73a;border-radius:12px;':'')+'">'+ico(g,62)+
        (isNew(g)?'<span style="position:absolute;top:-4px;left:-2px;background:#e0443a;color:#fff;font:800 10px system-ui;border-radius:8px;padding:1px 5px">NEW</span>':'')+
        (on?'<span style="position:absolute;top:-4px;right:-2px;background:#3f7a4a;color:#fff;font:800 11px system-ui;border-radius:8px;padding:0 5px">✓</span>':'')+
        (g.locked?'<span style="position:absolute;top:40px;right:0;font-size:13px">🔒</span>':'')+
        (IV.multi?'<span style="position:absolute;top:40px;left:2px;font-size:15px">'+(pk?'☑':'☐')+'</span>':'')+
        '<span class="item-count" style="position:absolute;top:auto;bottom:-6px;left:50%;right:auto;transform:translateX(-50%);white-space:nowrap">Lv '+g.lv+(g.up?' +'+g.up:'')+'</span></button>';}).join(''):'<p style="grid-column:1/-1;font:600 15px system-ui;color:#6a4a2a"><span>No gear here yet. Monsters drop it: ordinary ones sometimes, bosses more often.</span></p>';
    /* details */
    const g=byId(IV.sel);
    if(!g){det.innerHTML='<h3>Item Details</h3><p>Select an item to see its details.</p>';}
    else{if(isNew(g)&&!IV.multi){seen()[g.id]=1;}
      const r=RC[g.rarity]||RC.common,on=!!Wn[g.id],n=(g.up|0)+1,cst={scrap:2*n,shard:Math.max(0,n-2)},M=GEAR.mats,canUp=g.up<5&&M.scrap>=cst.scrap&&M.shard>=cst.shard,blocked=g.locked||on;
      const b=(id,lab,bg,dis)=>'<button type="button" data-ga="'+id+'" '+(dis?'disabled ':'')+'style="flex:1 1 45%;margin:3px;padding:9px 6px;border:0;border-radius:10px;background:'+(dis?'#d8cdb8':bg)+';color:'+(dis?'#8a7a66':'#fff')+';font:700 15px system-ui;cursor:'+(dis?'default':'pointer')+'">'+lab+'</button>';
      const tg=k=>armed&&armed.id===g.id&&armed.k===k;
      det.innerHTML='<h3>Item Details</h3><div class="item-feature">'+ico(g,92)+'<div><small><span style="color:'+r[0]+'">'+r[1]+'</span> <span>'+r[2]+'</span> · <span>'+SLOTN[SLOTS.indexOf(g.slot)]+'</span></small><h4>'+nm(g)+'</h4><span>Lv '+g.lv+'</span>'+(g.locked?' 🔒':'')+'</div></div>'+
        '<div style="margin:10px 0;padding:10px 12px;background:#f7ebc8;border:2px solid #d3bb86;border-radius:8px;font:600 16px system-ui;color:#4a2c18"><div>'+statHtml(g.stats)+'</div><div style="margin-top:6px;font-size:14px">'+cmpHtml(g)+'</div>'+(g.src?'<div style="margin-top:6px;font-size:12px;opacity:.75"><span>Dropped by a monster</span></div>':'')+'</div>'+
        '<div style="display:flex;flex-wrap:wrap">'+b('wear',on?'Take off':'Wear','#3f7a4a')+b('lock',g.locked?'🔓 Unlock':'🔒 Lock','#7a6a4a')+
        b('up',g.up>=5?'⬆ Max +5':'⬆ +'+n+' · '+cst.scrap+'🔩'+(cst.shard?' '+cst.shard+'✨':''),'#3f6fa8',!canUp)+
        b('salv',tg('salv')?'Tap again ♻️':'♻️ Salvage','#8a5a2a',blocked)+b('sell',tg('sell')?'Tap again 💰':'💰 Sell · '+(g.price|0)+'c','#c8741c',blocked)+'</div>'+
        (blocked?'<small style="display:block;margin:4px;color:#7a5a3a">'+(on?'Take it off first to sell or salvage.':'Locked: unlock to sell or salvage.')+'</small>':'');}
    const re=()=>{try{rerender();}catch(e){}};
    c.querySelectorAll('[data-gc]').forEach(el=>el.onclick=async ev=>{ev.stopPropagation();const k=el.dataset.gc,v=el.dataset.gv;
      if(k==='slot')IV.slot=v;else if(k==='rar')IV.rar=v;else if(k==='sort')IV.sort=v;
      else if(k==='multi'){IV.multi=v==='1';IV.pick={};armed=null;}
      else if(k==='best')GEAR.wearBest();
      else if(k==='pickc'){L.forEach(x=>{if(x.rarity==='common'&&!x.locked&&!Wn[x.id])IV.pick[x.id]=1;});}
      else if(k==='pickw'){L.forEach(x=>{const w=wornIn(x.slot);if(w&&x.id!==w.id&&!x.locked&&score(x)<score(w))IV.pick[x.id]=1;});}
      else if(k==='msell'||k==='msalv'){if(!(armed&&armed.k===k)){armed={k};setTimeout(()=>{if(armed&&armed.k===k){armed=null;re();}},3500);}
        else{armed=null;const ids=sel.map(Number);if(k==='msell')await GEAR.sell(ids);else await GEAR.salvage(ids);IV.pick={};}}
      re();});
    grid.querySelectorAll('[data-gid]').forEach(el=>el.onclick=ev=>{ev.stopPropagation();const id=+el.dataset.gid,x=byId(id);
      if(IV.multi){if(x&&!x.locked&&!Wn[id])IV.pick[id]=!IV.pick[id];}else{IV.sel=id;armed=null;}re();});
    det.querySelectorAll('[data-ga]').forEach(el=>el.onclick=async ev=>{ev.stopPropagation();const x=byId(IV.sel);if(x)await doAct(el.dataset.ga,x,re);});
    try{if(typeof LANG!=='undefined'&&LANG!=='en'&&typeof trWalk==='function'){trWalk(c);trWalk(grid);trWalk(det);}}catch(e){}
  }catch(e){console.warn('gear inv',e);}};
  /* Job Gear with the Inventory plan on: the picked slot's items with ▲▼ against what is worn, tap = wear / take off, Wear best, a way to the Inventory */
  GEAR.mount2=function(host,slotIdx,rerender){try{
    if(Date.now()-GEAR.t>60000){GEAR.t=Date.now();Promise.all([GEAR.refresh(),GEAR.refreshMats()]).then(()=>{try{rerender&&rerender();}catch(e){}});}
    const sl=SLOTS[slotIdx]||'cup',E=eq(),items=GEAR.list.filter(g=>g.slot===sl).sort((a,b)=>(E[sl]===b.id)-(E[sl]===a.id)||score(b)-score(a));
    const box=document.createElement('div');box.className='gearFound';box.style.cssText='margin-top:10px;border-top:2px dashed #d9b98a;padding-top:8px';
    let h='<h3 style="margin:2px 0 4px">Found gear'+(GEARINV_LIVE?'':' <small style="font-weight:600;color:#a06a2a">· Look Lab</small>')+'</h3>';
    h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button type="button" data-g2="best" style="flex:1;padding:7px;border:0;border-radius:10px;background:#3f7a4a;color:#fff;font:700 13px system-ui;cursor:pointer">★ Wear best</button><button type="button" data-g2="inv" style="flex:1;padding:7px;border:0;border-radius:10px;background:#7a5a2a;color:#fff;font:700 13px system-ui;cursor:pointer">🎒 Manage in Inventory › Gear</button></div>';
    if(!(AUTH&&AUTH.user))h+='<small>Sign in with Google: monsters drop gear into your account.</small>';
    else if(!items.length)h+='<small>Nothing found for this slot yet. Ordinary monsters drop Common gear sometimes, bosses drop Rare.</small>';
    items.slice(0,30).forEach(g=>{const on=E[sl]===g.id,r=RC[g.rarity]||RC.common;
      h+='<button class="wear'+(on?' picked':'')+'" data-g2id="'+g.id+'" style="display:flex;gap:8px;align-items:center;border:3px solid '+r[0]+';border-radius:12px;margin:4px 0;width:100%;text-align:left">'+ico(g,40)+'<div style="flex:1"><span style="color:'+r[0]+';font-weight:800">'+r[1]+'</span> '+nm(g)+'<span> · Lv '+g.lv+'</span>'+(on?' ✓':'')+(g.locked?' 🔒':'')+(isNew(g)?' <span style="background:#e0443a;color:#fff;font:800 10px system-ui;border-radius:8px;padding:1px 5px">NEW</span>':'')+
        '<small style="display:block">'+statHtml(g.stats)+'</small><small style="display:block">'+cmpHtml(g)+'</small></div></button>';});
    const bt=statTxt(GEAR.bonus());
    h+='<small style="display:block;margin-top:6px"><span>Worn gear:</span> '+(bt?statHtml(GEAR.bonus()):'<span>none</span>')+'</small>';
    box.innerHTML=h;host.appendChild(box);
    box.querySelectorAll('[data-g2id]').forEach(el=>el.onclick=ev=>{ev.stopPropagation();const id=+el.dataset.g2id,E2=eq();E2[sl]=E2[sl]===id?null:id;seen()[id]=1;cache=null;try{save();}catch(e){}try{rerender&&rerender();}catch(e){}});
    box.querySelectorAll('[data-g2]').forEach(el=>el.onclick=ev=>{ev.stopPropagation();if(el.dataset.g2==='best'){GEAR.wearBest();try{rerender&&rerender();}catch(e){}}
      else{try{globalThis.__JOURNAL_GO&&globalThis.__JOURNAL_GO(3,'Gear');}catch(e){}}});
    try{if(typeof LANG!=='undefined'&&LANG!=='en'&&typeof trWalk==='function')trWalk(box);}catch(e){}
  }catch(e){console.warn('gear panel 2',e);}};
  /* centre-screen box when a kill drops gear (kill answer .gear) */
  GEAR.drop=function(g){try{if(!g)return;if(g.full){toast('Gear bag full (300). Sell or salvage old gear in the Battle Journal or to Flint at the Fern Falls pub.',3.4);return;}
    GEAR.list.unshift(g);cache=null;const r=RC[g.rarity]||RC.common;
    const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.8);z-index:200;background:linear-gradient(#fffefb,#ffe9b8);border:5px solid '+r[0]+';border-radius:18px;padding:18px 30px;text-align:center;font:700 21px Kanit,sans-serif;color:#7a3f12;box-shadow:0 10px 40px #0007;transition:transform .35s,opacity .4s;opacity:0;pointer-events:none';
    d.innerHTML='<span style="color:'+r[0]+';font-size:24px">'+r[1]+'</span><br>'+'<span>'+(g.rarity==='rare'?'Rare gear!':'New gear!')+'</span><br><span style="font-size:17px;font-weight:600">'+esc(g.name)+' · Lv '+g.lv+'</span><br><span style="font-size:14px;font-weight:600">'+statHtml(g.stats)+'</span><br><span style="font-size:12px;font-weight:500">Battle Journal › Job Gear to wear it</span>';
    document.body.appendChild(d);try{if(typeof LANG!=='undefined'&&LANG!=='en'&&typeof trWalk==='function')trWalk(d);}catch(e){}requestAnimationFrame(()=>{d.style.opacity=1;d.style.transform='translate(-50%,-50%) scale(1)';});
    setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),450);},4500);}catch(e){}};
  GEAR.SLOTS=SLOTS;GEAR.CAP=CAP;
  /* first list once signed in and running */
  let tries=0;const iv=setInterval(()=>{if(++tries>120){clearInterval(iv);return;}try{if(GEAR.ready()&&AUTH&&AUTH.user){clearInterval(iv);GEAR.refresh();GEAR.refreshMats();}}catch(e){}},3000);
}catch(e){console.warn('gear part',e);}})();
