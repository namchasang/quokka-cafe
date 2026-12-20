// ---------- Smaller time/place pills, no temperature, Look Lab (Paul, 20 Dec 2026: 'ใน hud เอาอุณหภูมิออก ลดขนาด font และกรอบของวันเวลา และชื่อ map ให้เลกลง 30%') ----------
// `?smallpills` (remembered qc-smallpills, `?nosmallpills` clears), SMALLPILLS_LIVE=false, window.__SMALLPILLS: HUD 2's weather/temperature pill
// (#h2wx) is hidden and the time + map name pills (#h2pills) are drawn at 70% (text and frame), anchored at their top-left corner.
const SMALLPILLS_LIVE=false;
(function(){
  let lab=false;try{const q=location.search+location.hash;if(/[?&#]nosmallpills\b/.test(q))localStorage.removeItem('qc-smallpills');else if(/[?&#]smallpills\b/.test(q))localStorage.setItem('qc-smallpills','1');lab=localStorage.getItem('qc-smallpills')==='1';}catch(e){}
  const on=SMALLPILLS_LIVE||lab;window.__SMALLPILLS={on};if(!on)return;
  const st=document.createElement('style');st.textContent=
    'body.hud2 #h2pills#h2pills{transform:scale(.7);transform-origin:0 0}'
   +'body.hud2 #h2wx#h2wx{display:none!important}';
  document.head.appendChild(st);
})();
