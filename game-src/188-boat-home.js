// ---------- Boat home to the café (Paul, 13 Dec 2026: 'พอจอดเรือแล้วให้ kip ขึ้นมายืนหน้าร้าน cafe เลย เพราะของเดิมจะติดที่ท่าเรือ') ----------
// When Kip ties up any boat (tour boat, own boat, jet ski, after a race) on Rottnest, a quick fade puts him on his feet in front
// of the café (the new-game start spot, café-local 0,2.9, nudged to free ground). Fast travel / bus / train (boatPark, transit on)
// are left alone. ?boatjetty = old (stay on the jetty).
var BOATHOME_LIVE=true;
if(BOATHOME_LIVE&&!/[?&#]boatjetty\b/.test(location.search+location.hash)){
  let was=false;
  function home(){if(transit||VISIT||zoneOf(player.x)!=='island')return;transit=true;fadeTarget=.95;
    setTimeout(()=>{try{player.x=IWx(0,2.9);player.z=IWz(0,2.9);try{const f=freeNear(player.x,player.z);player.x=f[0];player.z=f[1];}catch(e){}
      player.bike=false;updateCamera(0,true);save();}catch(e){}fadeTarget=0;transit=false;toast('⚓ Boat tied up. Back at the café!',2);},380);}
  setInterval(()=>{try{if(typeof BOAT==='undefined'||!running)return;const on=!!BOAT.on;if(was&&!on&&!transit)home();was=on;}catch(e){}},120);
  window.__BOATHOME={home};
}

/* Ferry home lands at the café front (Paul, 13 Dec 2026: 'ซื้อตั๋ว ferry จาก freemantle station แล้วพามาลงน้ำเลย แก้ให้มาลงหน้าร้านคาเฟ่ก็ได้'):
   the ferry stop on Rottnest still points at the old jetty spot, which is sea since the new wharf. ?boatjetty = old. */
(()=>{if(/[?&]boatjetty/.test(location.search))return;const w=()=>{if(typeof hubGo!=='function'){setTimeout(w,500);return;}
  const _hg=hubGo;hubGo=function(mode,z){const go=mode==='ferry'&&z==='island'&&!transit&&!VISIT;const r=_hg.apply(this,arguments);
    if(go)setTimeout(()=>{try{player.x=IWx(0,2.9);player.z=IWz(0,2.9);try{const f=freeNear(player.x,player.z);player.x=f[0];player.z=f[1];}catch(e){}
      player.mesh&&player.mesh.position.set(player.x,0,player.z);updateCamera(0,true);save();}catch(e){}},960);return r;};};w();})();
