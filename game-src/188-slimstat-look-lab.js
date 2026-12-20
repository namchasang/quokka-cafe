// ---------- Slim status bars, Look Lab (Paul, 20 Dec 2026: 'กล่องค่าสถานะตัวละคร kip ใน iphone เกะกะจอมากเลย ทำ looklab ให้กล่องโปร่งแสง มี 2 บรรทัด
//            แค่บรรทัดแถบบาร สีแดง กับสีเขียว') ----------
// `?slimstat` (remembered qc-slimstat, `?noslimstat` clears), SLIMSTAT_LIVE=false, window.__SLIMSTAT: the HUD's Kip status card
// (#h2battleStatus, part 188-hud2) loses its card, name, numbers and the STA/XP line: two thin bars only (red HP, green stamina)
// on a see-through backing at the top centre.
const SLIMSTAT_LIVE=false;
(function(){
  let lab=false;try{const q=location.search+location.hash;if(/[?&#]noslimstat\b/.test(q))localStorage.removeItem('qc-slimstat');else if(/[?&#]slimstat\b/.test(q))localStorage.setItem('qc-slimstat','1');lab=localStorage.getItem('qc-slimstat')==='1';}catch(e){}
  const on=SLIMSTAT_LIVE||lab;window.__SLIMSTAT={on};if(!on)return;
  const st=document.createElement('style');st.textContent=
    '#h2battleStatus#h2battleStatus{width:min(220px,30vw)!important;background:rgba(40,24,12,.22)!important;border:0!important;box-shadow:none!important;'
   +'padding:5px 7px!important;border-radius:10px!important;transform:translateX(-50%)!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important}'
   +'#h2battleStatus>div,#h2battleStatus small{display:none!important}'
   +'#h2battleStatus i{height:8px!important;margin:2px 0!important;background:rgba(0,0,0,.28)!important;box-shadow:0 0 0 1px rgba(255,255,255,.35) inset!important}'
   +'#h2battleStatus i:first-of-type{margin-top:0!important}#h2battleStatus i:last-of-type{margin-bottom:0!important}';
  document.head.appendChild(st);
})();
