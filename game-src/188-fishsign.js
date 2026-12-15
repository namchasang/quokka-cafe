// ---------- Camp sign: fishing spots (Paul, 15 Dec 2026: 'เพิ่ม feature ให้คุยกับป้าย serpentine camp เพื่อให้ marking จุดตกปลาใน map') ----------
// The Serpentine Falls camp sign becomes a tap point ('🪧 Camp sign · fishing board'). Reading it lists the fishing spots of the Serpentine group
// and, when Kip is done, marks them on the big map and the minimap (Map 2 kind 'fish', 🎣). Until then the Serpentine fishing spots stay off the map.
// Spots elsewhere (Rottnest, Fremantle) are not gated. State: S.fsign (1 = marked). ?nofishsign = off. window.__FISHSIGN
var FISHSIGN_LIVE=true;
const FISHSIGN={on:FISHSIGN_LIVE&&!/[?&#]nofishsign\b/.test(location.search+location.hash),GATED:['srp','srps','sjar','sdam','sscarp']};window.__FISHSIGN=FISHSIGN;
if(FISHSIGN.on)(()=>{
  const NAMES=[[/plank bridge/i,"Plank bridge"],[/falls pool/i,'Falls pool'],[/granite creek/i,'Granite creek'],[/fern creek/i,'Fern creek'],[/creek/i,'Park creek'],[/lookout|reservoir/i,'Dam lookout (deep water)']];
  FISHSIGN.name=l=>{l=String(l||'');for(const [re,n] of NAMES)if(re.test(l))return 'Fishing: '+n;return 'Fishing spot';};
  FISHSIGN.marked=()=>!!(S&&S.fsign);
  /* the map asks per zone whether fishing pins may show */
  FISHSIGN.show=z=>FISHSIGN.GATED.indexOf(z)<0||FISHSIGN.marked();
  const LINES=[
    {who:'Camp sign',text:'🎣 SERPENTINE FALLS FISHING BOARD. Redfin perch and western minnows, best at dawn and dusk. Catch and release is the camp way.'},
    {who:'Camp sign',text:'At the camp: the falls pool, Granite creek and Fern creek. Down the tracks: the park creek by the Ranger Station, and deep water off the Dam Lookout deck.'},
    {who:'Kip',text:'Handy. I’ll pin them all on my map so I can find them again.'}];
  function pos(){try{const w=new THREE.Vector3();CAMPPARK.CK.POINTS.sign.getWorldPosition(w);return[w.x,w.z];}catch(e){return null;}}
  function read(){if(!running||overlay)return;const first=!FISHSIGN.marked();
    say(first?LINES:[LINES[0],LINES[1]],()=>{if(!FISHSIGN.marked()){S.fsign=1;try{toast('🎣 Fishing spots marked on your map',2.6);}catch(e){}}});}
  FISHSIGN.read=read;
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(zoneOf(player.x)==='srp'){const p=pos();if(p)TT.push({x:p[0],z:p[1],r:2.4,label:'🪧 Camp sign · '+(FISHSIGN.marked()?'fishing board':'read the fishing board'),act:read});}}catch(e){}return TT;};
})();
