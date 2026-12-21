/* ===== Job Gear as a character screen, Look Lab (Paul, 21 Dec 2026: 'ออกแบบหน้านี้ใหม่แบบ game rpg AAA ให้ฟังชั่นอยู่ครบและแบ่งเป็นสัดส่วน กดง่าย') =====
   ?gearaaa (remembered qc-gearaaa, ?nogearaaa clears). Read by scene.js equipment()/axLayout() through globalThis.__GEARAAA. */
var GEARAAA_LIVE=false;
(function(){
  let lab=false;try{const q=location.search;if(/[?&]nogearaaa\b/.test(q))localStorage.removeItem('qc-gearaaa');else if(/[?&]gearaaa\b/.test(q))localStorage.setItem('qc-gearaaa','1');lab=localStorage.getItem('qc-gearaaa')==='1';}catch(e){}
  window.__GEARAAA={get on(){return GEARAAA_LIVE||lab;}};
})();
