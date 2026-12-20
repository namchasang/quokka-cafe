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
