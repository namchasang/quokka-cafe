// ---------- Fern Falls Look Lab flag (Paul, 16 Dec 2026): must run before part 188-edges-look-lab ----------
// ?fern adds ?edges&edge=fern to the address (edge maps on, Kip dropped at Fern Falls); ?fernpub drops him inside the pub.
// Remembered on this device as qc-fern until ?nofern. FERN_LIVE (part 188-fernfalls-look-lab) turns it on for everyone later.
(function(){try{const q=location.search+location.hash;if(/[?&#]nofern\b/.test(q)){localStorage.removeItem('qc-fern');return;}
  let on=/[?&#]fern(pub)?\b/.test(q);if(on)localStorage.setItem('qc-fern','1');else on=localStorage.getItem('qc-fern')==='1'&&!/[?&#]pnew\b/.test(q);
  if(!on||/[?&#]edges\b/.test(q))return;const drop=/[?&#]fernpub\b/.test(q)?'&edge=fernpub':/[?&#]fern\b/.test(q)&&!/[?&#]edge=/.test(q)?'&edge=fern':'';
  history.replaceState(null,'',location.pathname+(location.search?location.search+'&':'?')+'edges'+drop+location.hash);}catch(e){}})();
