// ---------- Kip's Club: VIP monthly membership (Paul, 19 Dec 2026: $2 a month, 1,000 gems a month; opens with the pub, GM accounts only for now) ----------
// Contract: claude/quokka-cafe-fern-falls-battle.md section 14. Server side: supabase/qc_vip.sql + the Stripe webhook (qc-stripe-webhook).
// A member is a player whose qc_me says vip (a paid, current subscription, or a GM account for testing). Perks are comfort and cosmetics, never
// combat power: Postie Ken travel is free (part 188-postie reads __VIP.active()). More perks are added here one at a time.
// VIP_LIVE=false: only GM accounts see and feel it. Set true after Paul says 'ขึ้นเกมได้'. ?novip = off.
var VIP_LIVE=false;
const VIP_LINK='https://buy.stripe.com/3cI6oH4tm6wCfSldEmcwg08';/* Stripe subscription Payment Link for Kip's Club; empty = 'opens very soon' */
const VIP={live:VIP_LIVE,on:!/[?&#]novip\b/.test(location.search+location.hash)};window.__VIP=VIP;
VIP.gm=()=>{try{return typeof isGM==='function'&&isGM();}catch(e){return false;}};
VIP.member=()=>{try{return !!(typeof AUTH!=='undefined'&&AUTH.me&&AUTH.me.vip);}catch(e){return false;}};
/* active: perks apply. Before launch only GM accounts (server vip flag, or the GM device flag) */
VIP.active=()=>VIP.on&&(VIP.live?VIP.member()||VIP.gm():VIP.gm()&&(VIP.member()||VIP.gm()));
VIP.end=()=>{try{return AUTH.me&&AUTH.me.vip_end?new Date(AUTH.me.vip_end):null;}catch(e){return null;}};
VIP.open=function(){
  if(document.getElementById('vipOv'))return;
  const paid=!!(AUTH.me&&AUTH.me.vip_paid),e=VIP.end();
  const o=document.createElement('div');o.id='vipOv';o.style.cssText='position:fixed;inset:0;z-index:95;background:rgba(20,30,40,.55);display:flex;align-items:center;justify-content:center;padding:12px';
  const perks=['🛶 Postie Ken travel is free','🎁 A bonus gift every day (coming)','💎 1,000 gems every month while you are a member','🎨 A new exclusive café piece each month, yours to keep','🏷️ Kip’s Club badge'];
  o.innerHTML='<div style="background:#fbf3df;color:#4a2f1d;border:3px solid #8a5a34;border-radius:14px;max-width:420px;width:100%;padding:16px;font:14px/1.45 Georgia,serif">'+
   '<h3 style="margin:0 0 6px">⭐ Kip’s Club</h3><p style="margin:0 0 8px">Comfort and cosmetics. No combat power, ever.</p>'+
   '<ul style="margin:0 0 10px;padding-left:20px">'+perks.map(p=>'<li>'+p+'</li>').join('')+'</ul>'+
   '<p style="margin:0 0 10px;opacity:.85">'+(paid?'You are a member'+(e?' until '+e.toLocaleDateString():'')+'.':VIP.gm()?'GM test: perks are on for this account.':'$2 a month. Cancel any time.')+'</p>'+
   '<div style="display:flex;gap:8px;justify-content:flex-end">'+(!paid&&!VIP.gm()?'<button id="vipJoin" style="padding:8px 14px;border-radius:8px;border:0;background:#c8553d;color:#fff;font:inherit">Join · $2/month</button>':'')+'<button id="vipX" style="padding:8px 14px;border-radius:8px;border:1px solid #8a5a34;background:#fff;font:inherit">Close</button></div></div>';
  document.body.appendChild(o);
  o.querySelector('#vipX').onclick=()=>o.remove();
  const j=o.querySelector('#vipJoin');if(j)j.onclick=()=>{try{if(!VIP_LINK){toast('Kip’s Club opens very soon!',3);return;}if(!(AUTH.s&&AUTH.user)){toast('Sign in with Google first (Account) so your membership lands on your account.',4);return;}
    const w=window.open(VIP_LINK+(VIP_LINK.includes('?')?'&':'?')+'client_reference_id='+encodeURIComponent(AUTH.user.id||''),'_blank');if(w)w.opener=null;}catch(er){}};
};
/* Settings button (Paul, 19 Dec 2026: 'เพิ่มปุ่ม'): '⭐ Kip's Club' in the Settings sheet; before launch only GM accounts see it (VIP.live false), everyone once live. */
if(VIP.on)(function add(n){
  const u=document.getElementById('langBtn')||document.getElementById('tiltBtn')||document.getElementById('unstuckBtn');
  if(!u)return (n||0)<40&&setTimeout(()=>add((n||0)+1),500);
  if(document.getElementById('vipBtn'))return;
  const b=document.createElement('button');b.id='vipBtn';b.type='button';b.className='panel hudBtn more';b.setAttribute('data-notr','');b.textContent='⭐ Kip’s Club';
  b.addEventListener('click',e=>{e.stopPropagation();setTimeout(VIP.open,0);});
  u.parentNode.insertBefore(b,u);
  const vis=()=>{b.style.display=(VIP.live||VIP.gm())?'':'none';};vis();setInterval(vis,2000);
})(0);
/* a GM-only way in until it opens: console / Settings button later */
VIP.QA={open:()=>VIP.open()};
