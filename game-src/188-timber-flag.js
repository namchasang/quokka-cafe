// ---------- Timber Town Look Lab flag (Paul, 13 Dec 2026): must run before part 188-edges-look-lab ----------
// Timber Town is built from edge maps (EDGEMAP.make) and joins Serpentine's Jarrah Forest by an edge gate, so its lab needs the edge maps on.
// ?timber (remembered on this device as qc-timber until ?notimber) adds ?edges&edge=timber to the address before the edges part reads it,
// so Kip is dropped in Timber Town. TIMBER_LIVE (part 188-timbertown-look-lab) turns it on for everyone later.
(function(){try{const q=location.search+location.hash;if(/[?&#]notimber\b/.test(q)){localStorage.removeItem('qc-timber');return;}
  let on=/[?&#]timber\b/.test(q);if(on)localStorage.setItem('qc-timber','1');else on=localStorage.getItem('qc-timber')==='1'&&!/[?&#]pnew\b/.test(q);
  if(!on||/[?&#]edges\b/.test(q))return;const drop=/[?&#]timber\b/.test(q)&&!/[?&#]edge=/.test(q)?'&edge=timber':'';
  history.replaceState(null,'',location.pathname+(location.search?location.search+'&':'?')+'edges'+drop+location.hash);}catch(e){}})();
