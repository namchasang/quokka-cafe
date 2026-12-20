// ---------- Kip's Club: VIP monthly membership (Paul, 19 Dec 2026: $2 a month, 1,000 gems a month; opens with the pub, GM accounts only for now) ----------
// Contract: claude/quokka-cafe-fern-falls-battle.md section 14. Server side: supabase/qc_vip.sql + the Stripe webhook (qc-stripe-webhook).
// A member is a player whose qc_me says vip (a paid, current subscription, or a GM account for testing). Perks are comfort and cosmetics, never
// combat power: Postie Ken travel is free (part 188-postie reads __VIP.active()). More perks are added here one at a time.
// VIP_LIVE=false: only GM accounts see and feel it. Set true after Paul says 'ขึ้นเกมได้'. ?novip = off.
var VIP_LIVE=false;
const VIP_LINK='https://buy.stripe.com/3cI6oH4tm6wCfSldEmcwg08';/* monthly A$2, 1-day free trial (Stripe plink_1UoBleEbTScdka3GPpC1Yryc) */
const VIP_LINK_Y='https://buy.stripe.com/eVqdR94tm8EK0Xr6bUcwg09';/* yearly A$19.20 = 20% off 12 months, 1-day free trial (plink_1UodeWEbTScdka3Gt5siO1Nl; Paul, 20 Dec 2026) */
const VIP_PORTAL='https://billing.stripe.com/p/login/cNi5kDgc44ou9tXbwecwg00';/* Stripe customer portal: sign in with the email used to pay, then cancel / card / receipts */
const VIP={live:VIP_LIVE,on:!/[?&#]novip\b/.test(location.search+location.hash)};window.__VIP=VIP;
VIP.gm=()=>{try{return typeof isGM==='function'&&isGM();}catch(e){return false;}};
VIP.member=()=>{try{return !!(typeof AUTH!=='undefined'&&AUTH.me&&AUTH.me.vip);}catch(e){return false;}};
/* active: perks apply. Before launch only GM accounts (server vip flag, or the GM device flag) */
VIP.active=()=>VIP.on&&(VIP.live?VIP.member()||VIP.gm():VIP.gm()&&(VIP.member()||VIP.gm()));
VIP.end=()=>{try{return AUTH.me&&AUTH.me.vip_end?new Date(AUTH.me.vip_end):null;}catch(e){return null;}};
VIP.plan=()=>{try{return AUTH.me&&AUTH.me.vip_paid?(AUTH.me.vip_plan||''):'';}catch(e){return '';}};
const VT=x=>typeof trS==='function'?trS(x):x;
/* yearly members claim 1,000 gems once a calendar month (server qc_vip_claim, supabase/qc_vip_year.sql) */
VIP.claim=async function(btn){try{if(btn)btn.disabled=true;const j=await acRpc('qc_vip_claim',{});
  if(j&&j.ok){toast(VT('💎 +1,000 gems from Kip’s Club!'),4);try{await authRefreshMe();}catch(e){}}
  else toast(j&&j.reason==='claimed'?VT('This month’s gems are already claimed. See you next month!'):VT('Only yearly members claim gems here.'),4);}catch(e){toast(VT('Could not reach the server. Try again soon.'),4);}
  const o=document.getElementById('vipOv');if(o){o.remove();VIP.open();}};
const btnS='padding:8px 12px;border-radius:8px;font:inherit;cursor:pointer;';
VIP.open=function(){
  if(document.getElementById('vipOv'))return;
  const me=(typeof AUTH!=='undefined'&&AUTH.me)||{},paid=!!me.vip_paid,e=VIP.end(),plan=VIP.plan(),trial=me.vip_status==='trialing';
  const o=document.createElement('div');o.id='vipOv';o.style.cssText='position:fixed;inset:0;z-index:95;background:rgba(20,30,40,.55);display:flex;align-items:center;justify-content:center;padding:12px';
  const perks=['🛶 Postie Ken travel is free','💎 1,000 gems every month while you are a member (monthly: with each payment · yearly: claim here once a month)','✨ More comfort perks on the way'];
  const st=paid?(VT(trial?'Free trial':plan==='year'?'Yearly member':'Monthly member')+(e?' · '+VT('until')+' '+e.toLocaleDateString():'')):VIP.gm()?VT('GM test: perks are on for this account.'):'';
  o.innerHTML='<div style="background:#fbf3df;color:#4a2f1d;border:3px solid #8a5a34;border-radius:14px;max-width:440px;width:100%;max-height:calc(100vh - 24px);overflow:auto;padding:16px;font:14px/1.45 Georgia,serif">'+
   '<h3 style="margin:0 0 6px">⭐ Kip’s Club</h3><p style="margin:0 0 8px">'+VT('Comfort and cosmetics. No combat power, ever.')+'</p>'+
   '<ul style="margin:0 0 10px;padding-left:20px">'+perks.map(p=>'<li>'+VT(p)+'</li>').join('')+'</ul>'+
   (st?'<p style="margin:0 0 8px;font-weight:700">'+st+'</p>':'')+
   (!paid?'<p style="margin:0 0 8px;font-size:12.5px;opacity:.85">'+VT('1 day free, then A$2 a month or A$19.20 a year (20% off). It renews until you cancel; cancel any time in Manage membership. Under 18? Ask a parent first.')+'</p>':'')+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">'+
   (!paid&&!VIP.gm()?'<button id="vipJoin" style="'+btnS+'border:0;background:#c8553d;color:#fff">'+VT('Monthly · A$2')+'</button><button id="vipJoinY" style="'+btnS+'border:0;background:#4f7f8c;color:#fff">'+VT('Yearly · A$19.20')+'</button>':'')+
   (plan==='year'&&!trial?(me.vip_claimed?'<button disabled style="'+btnS+'border:1px solid #bbb;background:#eee;color:#888">'+VT('Gems claimed this month')+'</button>':'<button id="vipClaim" style="'+btnS+'border:0;background:#d99a2b;color:#fff">'+VT('💎 Claim 1,000 gems')+'</button>'):'')+
   '<button id="vipManage" style="'+btnS+'border:1px solid #8a5a34;background:#fff">'+VT('Manage membership')+'</button>'+
   '<button id="vipX" style="'+btnS+'border:1px solid #8a5a34;background:#fff">'+VT('Close')+'</button></div>'+
   '<p style="margin:8px 0 0;font-size:11.5px;opacity:.75">'+VT('Manage membership: sign in with the email you paid with to cancel, change your card or see receipts.')+'</p></div>';
  document.body.appendChild(o);
  o.querySelector('#vipX').onclick=()=>o.remove();
  const go=(link)=>{try{if(!link){toast(VT('Kip’s Club opens very soon!'),3);return;}if(!(AUTH.s&&AUTH.user)){toast(VT('Sign in with Google first (Account) so your membership lands on your account.'),4);return;}
    const w=window.open(link+(link.includes('?')?'&':'?')+'client_reference_id='+encodeURIComponent(AUTH.user.id||''),'_blank');if(w)w.opener=null;}catch(er){}};
  const j=o.querySelector('#vipJoin');if(j)j.onclick=()=>go(VIP_LINK);
  const jy=o.querySelector('#vipJoinY');if(jy)jy.onclick=()=>go(VIP_LINK_Y);
  const c=o.querySelector('#vipClaim');if(c)c.onclick=()=>VIP.claim(c);
  o.querySelector('#vipManage').onclick=()=>{try{const w=window.open(VIP_PORTAL,'_blank');if(w)w.opener=null;}catch(er){}};
};
/* back from Stripe (?vip=1): ask the server a few times until the webhook has landed */
if(/[?&]vip=1\b/.test(location.search)){let n=0;const t=setInterval(async()=>{n++;try{if(typeof authRefreshMe==='function')await authRefreshMe();}catch(e){}
  if((AUTH.me&&AUTH.me.vip_paid)||n>8){clearInterval(t);if(AUTH.me&&AUTH.me.vip_paid)toast(VT('⭐ Welcome to Kip’s Club!'),4);}},4000);}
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
