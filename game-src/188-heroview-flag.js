// ---------- Hero view Look Lab flag (Paul, 22 Dec 2026): must run before part 188-edges-look-lab ----------
// ?heroview adds &edge=bflow to the address (unless it names a map) so Kip is dropped in Wildflower Plains, where the lab is; ?heroview&ferngorge&fern goes to Fern Falls instead (signed in). See part 188-heroview-look-lab.
(function(){try{const q=location.search+location.hash;if(!/[?&#]heroview\b/.test(q)||/[?&#](edge=|fern\b|fernpub\b)/.test(q))return;
  history.replaceState(null,'',location.pathname+(location.search?location.search+'&':'?')+'edge=bflow'+location.hash);}catch(e){}})();
