// ---------- See-through walk stick, Look Lab (Paul, 20 Dec 2026: 'วงกลมปุ่มควบคุมให้เปนโปร่งแสงเส้นจางๆ เพื่อบอกว่าให้กดจากจอมือถือตรงนี้') ----------
// `?ghostpad` (remembered qc-ghostpad, `?noghostpad` clears), GHOSTPAD_LIVE=false, window.__GHOSTPAD: the HUD 2 walk stick (#movePad)
// loses its cream/wood disc: only a faint white outline ring, a faint nub and faint W A S D letters, so the game shows through.
// Beats both the cream and the Forest-wood HUD styles (doubled id). The keys still light up when pressed.
const GHOSTPAD_LIVE=false;
(function(){
  let lab=false;try{const q=location.search+location.hash;if(/[?&#]noghostpad\b/.test(q))localStorage.removeItem('qc-ghostpad');else if(/[?&#]ghostpad\b/.test(q))localStorage.setItem('qc-ghostpad','1');lab=localStorage.getItem('qc-ghostpad')==='1';}catch(e){}
  const on=GHOSTPAD_LIVE||lab;window.__GHOSTPAD={on};if(!on)return;
  const P='body.hud2 #movePad#movePad';
  const st=document.createElement('style');st.textContent=
    P+'{background:radial-gradient(circle,rgba(255,255,255,.07) 0 70%,rgba(255,255,255,0) 71%)!important;box-shadow:0 0 0 2px rgba(255,255,255,.42),0 0 0 3px rgba(0,0,0,.12)!important}'
   +P+' .k{background:rgba(255,255,255,.08)!important;border:1.5px solid rgba(255,255,255,.4)!important;color:rgba(255,255,255,.75)!important;box-shadow:none!important;text-shadow:0 1px 2px rgba(0,0,0,.45)}'
   +P+' .k.on{background:rgba(255,216,107,.55)!important;color:#4a2a08!important;border-color:rgba(255,236,170,.9)!important}'
   +P+' .nub{background:rgba(255,255,255,.14)!important;box-shadow:0 0 0 1.5px rgba(255,255,255,.5)!important;opacity:.8}'
   +P+' .nub svg{opacity:.55}';
  document.head.appendChild(st);
})();
