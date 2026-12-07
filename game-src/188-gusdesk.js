// ---------- Gus runs the jetty (Paul, 7 Dec 2026: "ตรงท่าเรือ เอาปุ่มที่ทำให้ เลือก map อื่นกับ outer world ออก แก้ให้เมนูทุกอย่างจากท่าเรือต้องคุยกับ Gus เท่านั้น") ----------
// The Rottnest jetty had its own tap buttons: ferries to other towns, the South Perth evening ferry, Fremantle, the world map
// (outer world), harbour upgrades, the tour boat, the dive boat and the boat race. They all go; walking up to Gus and talking
// to him opens one menu with the same choices (and a chat). Fishing spots, quests and the café are untouched. ?oldjetty = old buttons.
const GUSDESK={on:!/[?&#]oldjetty\b/.test(location.search+location.hash),list:[]};
if(GUSDESK.on){
  const JETTY_RE=/^(Ferry|Ferries|Harbour|Fremantle|World map|Take the tour boat|\u{1F3C1} Boat race|\u{1F93F} Dive boat)/u;
  const near=(t,g)=>Math.hypot(t.x-g.x,t.z-g.z)<16;
  GUSDESK.open=function(){if(!running||overlay)return;const L=GUSDESK.list.slice();
    const opts=[{id:'gchat',name:'Chat with Gus',note:'Harbour news and tips',fare:0,btn:'Talk',ride:()=>talkGus()}];
    L.forEach((t,i)=>opts.push({id:'gus'+i,name:t.label.replace(/^[^\w]+\s*/u,''),note:t.disabled?'':'',lock:t.disabled?'Locked (see Quests)':null,fare:0,btn:'Go',ride:()=>{try{t.act();}catch(e){console.error(e);}}}));
    openTravel('Gus · Main Jetty','Where are we off to, Kip?',opts,'Ferries, boats and trips all leave from Gus’s jetty.');
    opts.forEach(o=>{const b=document.getElementById('go-'+o.id);if(b)b.textContent=o.btn;});};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{
    if(VISIT||zoneOf(player.x)!=='island'||typeof gus==='undefined'||!gus)return T;
    const out=[],keep=[];T.forEach(t=>{if(t&&t.label&&JETTY_RE.test(t.label)&&near(t,gus))out.push(t);else keep.push(t);});
    if(!out.length)return T;GUSDESK.list=out;
    keep.forEach(t=>{if(t.label==='Talk to Gus'){t.label='Talk to Gus · ferries, boats & trips';t.act=GUSDESK.open;}});
    return keep;}catch(e){return T;}};
}
