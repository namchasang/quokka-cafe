// ---------- Menus for the Island Builder's places to eat (Paul, 5 Dec 2026) ----------
// Dishes at the Thai restaurant, the fish & chip shop and the corner pub unlock with the fish Kip has caught (the fish book, S.fdex)
// and the crops he has grown (S.cdex, counted at every harvest; crops already in the basket count too). The builder page reads them
// from localStorage 'qc-menu-unlocks' (lib/engines/editor/editor.js, MENUS).
(()=>{
  try{const _h=harvest;harvest=function(i){const st=S&&S.plots&&S.plots[i];const k=st&&st.k;const r=_h.apply(this,arguments);try{if(k){S.cdex=S.cdex||{};S.cdex[k]=(S.cdex[k]||0)+1;}}catch(e){}return r;};}catch(e){}
  let last='';function write(){try{if(typeof S==='undefined'||!S)return;const fish=Object.keys(S.fdex||{}).filter(k=>S.fdex[k]>0);
      const crops=Object.keys(CROPS).filter(k=>k!=='fish'&&(((S.cdex||{})[k]||0)>0||((S.inv||{})[k]||0)>0));const t=JSON.stringify({fish,crops});if(t!==last){localStorage.setItem('qc-menu-unlocks',t);last=t;}}catch(e){}}
  setInterval(write,4000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')write();});addEventListener('pagehide',write);window.__menuUnlocks=()=>{write();return last;};
})();
