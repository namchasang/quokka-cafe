// ---------- Battle gear drops, round 1 (Paul, 20 Dec 2026: 'เริ่มรอบแรก (มอนสเตอร์ดรอปอุปกรณ์ Common และบอสดรอป Rare) เป็น Look Lab สำหรับ GM') ----------
// The server rolls every item inside qc_battle_kill (supabase/qc_gear.sql): ordinary 3% / elite 10% Common, boss 35% Rare, item level = monster level,
// none when Kip is 6+ levels above; GM accounts only (qc_gear_open) until Paul says 'ขึ้นเกมได้'. This part only lists them (qc_gear_list),
// lets Kip wear one per slot (S.gearEq {slot:id}, rides the cloud save) and adds the worn items' stats to the card bonus scene.js reads
// (window.__GEARCB, same keys as __CARDS.bonus: atk hp regen heal speed cdr taken cost). Only items the server lists count.
// Battle Journal: Equipment page, under the slot picker (scene.js calls __GEAR.mount). Drop box: __GEAR.drop(item) from the kill answer.
// Look Lab: GEAR_LIVE=false = GM or ?gear; ?nogear = off. Round 2 (Flint buys gear, materials upgrade it) and job weapons are not built.
var GEAR_LIVE=false;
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
  /* Equipment page panel: items for the picked slot */
  GEAR.mount=function(host,slotIdx,rerender){try{
    if(!host||!GEAR.ready())return;
    if(Date.now()-GEAR.t>60000){GEAR.t=Date.now();GEAR.refresh().then(()=>{try{rerender&&rerender();}catch(e){}});}
    const sl=SLOTS[slotIdx]||'cup',E=eq(),items=GEAR.list.filter(g=>g.slot===sl).sort((a,b)=>(b.rarity==='rare')-(a.rarity==='rare')||b.lv-a.lv);
    const box=document.createElement('div');box.className='gearFound';box.style.cssText='margin-top:10px;border-top:2px dashed #d9b98a;padding-top:8px';
    let h='<h3 style="margin:2px 0 6px">Found gear <small style="font-weight:600;color:#a06a2a">· Look Lab</small></h3>';
    if(!(AUTH&&AUTH.user))h+='<small>Sign in with Google: monsters drop gear into your account.</small>';
    else if(!items.length)h+='<small>No '+sl+' found yet. Ordinary monsters drop Common gear sometimes, bosses drop Rare.</small>';
    items.slice(0,30).forEach(g=>{const r=RC[g.rarity]||RC.common,on=E[sl]===g.id;
      h+='<button class="wear'+(on?' picked':'')+'" data-gearid="'+g.id+'" style="border:3px solid '+r[0]+';border-radius:12px;margin:4px 0;width:100%;text-align:left"><div><span style="color:'+r[0]+';font-weight:800;letter-spacing:1px">'+r[1]+'</span> '+esc(g.name)+' · Lv '+g.lv+(on?' ✓':'')+'<small>'+r[2]+' · '+esc(statTxt(g.stats))+(on?' · tap to take off':'')+'</small></div></button>';});
    const b=GEAR.bonus(),bt=statTxt(b);
    h+='<small style="display:block;margin-top:6px">Worn gear: '+(bt||'none')+'</small>';
    box.innerHTML=h;host.appendChild(box);
    box.querySelectorAll('[data-gearid]').forEach(btn=>btn.onclick=ev=>{ev.stopPropagation();const id=+btn.dataset.gearid,E2=eq();
      E2[sl]=E2[sl]===id?null:id;cache=null;try{save();}catch(e){}try{rerender&&rerender();}catch(e){}});
  }catch(e){console.warn('gear panel',e);}};
  /* centre-screen box when a kill drops gear (kill answer .gear) */
  GEAR.drop=function(g){try{if(!g)return;if(g.full){toast('Gear bag full (300). Old gear will be sellable soon.',3);return;}
    GEAR.list.unshift(g);cache=null;const r=RC[g.rarity]||RC.common;
    const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.8);z-index:200;background:linear-gradient(#fffefb,#ffe9b8);border:5px solid '+r[0]+';border-radius:18px;padding:18px 30px;text-align:center;font:700 21px Kanit,sans-serif;color:#7a3f12;box-shadow:0 10px 40px #0007;transition:transform .35s,opacity .4s;opacity:0;pointer-events:none';
    d.innerHTML='<span style="color:'+r[0]+';font-size:24px">'+r[1]+'</span><br>'+(g.rarity==='rare'?'Rare gear!':'New gear!')+'<br><span style="font-size:17px;font-weight:600">'+esc(g.name)+' · Lv '+g.lv+'</span><br><span style="font-size:14px;font-weight:600">'+esc(statTxt(g.stats))+'</span><br><span style="font-size:12px;font-weight:500">Battle Journal › Equipment to wear it</span>';
    document.body.appendChild(d);requestAnimationFrame(()=>{d.style.opacity=1;d.style.transform='translate(-50%,-50%) scale(1)';});
    setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),450);},4500);}catch(e){}};
  GEAR.SLOTS=SLOTS;GEAR.CAP=CAP;
  /* first list once signed in and running */
  let tries=0;const iv=setInterval(()=>{if(++tries>120){clearInterval(iv);return;}try{if(GEAR.ready()&&AUTH&&AUTH.user){clearInterval(iv);GEAR.refresh();}}catch(e){}},3000);
}catch(e){console.warn('gear part',e);}})();
