// ---------- Gus runs the jetty (Paul, 7 Dec 2026: "ตรงท่าเรือ เอาปุ่มที่ทำให้ เลือก map อื่นกับ outer world ออก แก้ให้เมนูทุกอย่างจากท่าเรือต้องคุยกับ Gus เท่านั้น") ----------
// The Rottnest jetty had its own tap buttons: ferries to other towns, the South Perth evening ferry, Fremantle, the world map
// (outer world), harbour upgrades, the tour boat, the dive boat and the boat race. They all go; walking up to Gus and talking
// to him opens one menu with the same choices (and a chat). Fishing spots, quests and the café are untouched. ?oldjetty = old buttons.
const GUSDESK={on:!/[?&#]oldjetty\b/.test(location.search+location.hash),list:[]};
if(GUSDESK.on){
  const JETTY_RE=/^(Ferry|Ferries|Harbour|Fremantle|Sail to|Last ferry|World map|Take the tour boat|Take a boat out|\u{1F3C1} Boat race|\u{1F93F} Dive boat)/u;
  const near=(t,g)=>Math.hypot(t.x-g.x,t.z-g.z)<(/^(Sail to|Last ferry|Ferry sails|Fremantle)/.test(t.label||'')?80:24);/* the old jetty's sail buttons stayed behind where the jetty used to be (Paul, 13 Dec 2026: 'ให้ย้ายไปที่ gus') */
  GUSDESK.open=function(){if(!running||overlay)return;const L=GUSDESK.list.slice();
    const opts=[{id:'gchat',name:'Chat with Gus',note:'Harbour news and tips',fare:0,btn:'Talk',ride:()=>talkGus()}];
    /* driving a boat first (Paul, 7 Dec 2026: 'เพิ่มเมนูขับเรือกับ gus') */L.sort((a,b)=>(/^Take (the tour boat|a boat out)/.test(b.label)?1:0)-(/^Take (the tour boat|a boat out)/.test(a.label)?1:0));
    /* the old 'Sail to Fremantle' lands at Fremantle Station like every other ferry to Fremantle (the town is through the station gate) */
    L.forEach(t=>{if(/^Sail to Fremantle/.test(t.label)&&window.__RAIL2&&__RAIL2.ferryToStation){t.label='Ferry to Fremantle Station · 30 min · '+HUBS.ferry.fare+'c';t.disabled=false;t.act=()=>{if(transit||VISIT)return;if(!pay(HUBS.ferry.fare))return;__RAIL2.ferryToStation();};}});
    L.forEach((t,i)=>opts.push({id:'gus'+i,name:/^Take the tour boat/.test(t.label)?'🚤 Drive the tour boat round Rottnest (whales, dolphins, seals, rare fish)':/^Take a boat out/.test(t.label)?'🚤 Drive a boat (the tour boat or your own)':t.label.replace(/^[^\w]+\s*/u,''),note:t.disabled?'':'',lock:t.disabled?'Locked (see Quests)':null,fare:0,btn:'Go',ride:()=>{try{t.act();}catch(e){console.error(e);}}}));
    openTravel('Gus · Main Jetty','Where are we off to, Kip?',opts,'Ferries, boats and trips all leave from Gus’s jetty.');
    opts.forEach(o=>{const b=document.getElementById('go-'+o.id);if(b)b.textContent=o.btn;});};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{
    if(VISIT||zoneOf(player.x)!=='island'||typeof gus==='undefined'||!gus)return T;
    const out=[],keep=[];T.forEach(t=>{if(t&&t.label&&JETTY_RE.test(t.label)&&near(t,gus))out.push(t);else keep.push(t);});
    if(!out.length)return T;GUSDESK.list=out;
    keep.forEach(t=>{if(t.label==='Talk to Gus'){t.label='Talk to Gus · ferries, boats & trips';t.act=GUSDESK.open;}});
    return keep;}catch(e){return T;}};
}
/* Paul, 7 Dec 2026 (screenshot of the jetty end): 'ย้ายป้ายออก · ป้าย harbour upgrade เอาออก ให้คุยกับ gus · gus เหมือนจมดินอยู่'. The KIP'S FERRY CO.
   arch and the HARBOUR UPGRADES board come off the jetty (harbour upgrades are in Gus's menu already); Gus stands on the builder ground. */
if(GUSDESK.on){
  let signsDone=false;
  setInterval(()=>{try{
    if(!signsDone&&typeof ISL!=='undefined'&&ISL.done){signsDone=true;
      try{ferrySign.visible=false;Object.values(ferrySign.userData).forEach(p=>p.visible=false);const _af=applyFerryCo;applyFerryCo=function(){_af.apply(this,arguments);ferrySign.visible=false;Object.values(ferrySign.userData).forEach(p=>p.visible=false);};}catch(e){}
      /* the harbour board: its two legs, the sign plane and its collider round HB */
      scene.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const p=o.geometry.parameters;if(Math.hypot(o.position.x-HB.x,o.position.z-HB.z)>1.2)return;
        if((o.geometry.type==='PlaneGeometry'&&Math.abs(p.width-1.4)<.01&&Math.abs(p.height-.75)<.01)||(o.geometry.type==='BoxGeometry'&&Math.abs(p.width-.12)<.01&&Math.abs(p.height-1.6)<.01))o.visible=false;});
      for(let i=colliders.length-1;i>=0;i--){const c=colliders[i];if(Math.abs((c.x1+c.x2)/2-HB.x)<.3&&Math.abs((c.z1+c.z2)/2-HB.z)<.3&&Math.abs(c.x2-c.x1-1.5)<.05)colliders.splice(i,1);}}
    if(gus&&gus.mesh&&typeof IBMAP!=='undefined'&&IBMAP.done){const p=gus.mesh.position;let wh=null;try{wh=WHARF2.W&&WHARF2.W.h(p.x,p.z);}catch(e){}gus.gy=wh!=null?wh:Math.max(0,IBMAP.groundAt(p.x,p.z));/* on the wharf deck: never drop to the sea floor (Paul, 13 Dec 2026) */}
  }catch(e){}},500);
}
