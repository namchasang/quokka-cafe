// ---------- Perth Pass on hold (Paul, 12 Dec 2026: 'แก้ให้ปุ่ม perth pass กดไม่ได้ก่อน เพราะจะปรับปรุงระบบไอเทมซื้อขายของ perth pass') ----------
// The Perth Pass button in the menu is greyed out and cannot be pressed, and no locked place opens the Pass screen,
// while the Pass shop and its items are being reworked. Players who already own the Pass keep it (hasPass() unchanged).
// Game Master accounts still open it as before; '?pass' opens it on a fresh device so the GM code can be typed.
// PASSLOCK_LIVE=false or '?passon' = old behaviour.
const PASSLOCK_LIVE=true;
(()=>{const q=location.search;if(!PASSLOCK_LIVE||/[?&]passon\b/.test(q))return;
  const open=()=>{try{return isGM()||/[?&]pass\b/.test(q);}catch(e){return false;}};
  const css=document.createElement('style');css.textContent=`#passBtn.passHold{opacity:.45;filter:grayscale(1);cursor:not-allowed;pointer-events:none}
#passBtn.passHold::after{content:' · soon';font-weight:400;font-size:.85em}`;document.head.appendChild(css);
  const lock=()=>{const b=document.getElementById('passBtn');if(!b)return;const on=!open();b.disabled=on;b.classList.toggle('passHold',on);
    if(on)b.title='The Perth Pass shop is being updated. Back soon!';else b.removeAttribute('title');};
  lock();setInterval(lock,2000);
  const oldOpen=openPass;
  openPass=function(where){if(open())return oldOpen.apply(this,arguments);
    try{toast(where==='freo'||where==='vp'?'\u{1F512} Perth Pass area · the Pass shop is being updated, back soon!':'The Perth Pass shop is being updated. Back soon!',3.5);}catch(e){}};
  window.__PASSLOCK={lock,open};
})();
