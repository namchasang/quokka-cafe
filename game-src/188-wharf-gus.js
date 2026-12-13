// ---------- Gus at the ticket kiosk, tour boat at the pontoon, no 2D people on the wharf (Paul, 13 Dec 2026:
// 'ที่ท่าเรือ ลบกล่องนี้ออก' · 'ลบคน 2d ออกด้วย' · 'ย้าย gus มาอยู่ที่ห้องตั๋วนี้' · 'wharf builder ให้คุยกับ gus ที่ห้องตั๋วเช่นกัน') ----------
// Runs after part 188-wharf2 and follows the wharf whenever the Wharf Builder moves it:
// - the tour boat moored at the old jetty spot sat under the new deck (its canopy poked up through the planks as a box): its home and
//   tie-up spot move to the wharf's boat berth by the pontoon;
// - Gus (sprite + anime model + shadow) stands at the FERRY TICKETS kiosk window, on the deck height;
// - '🛠️ Wharf Builder' leaves the shore end and joins Gus's menu;
// - flat 2D people (walking sprites) on the wharf are not drawn (camera layer 31); 3D/anime models still show. ?wharfgus0 = off.
var WHARFGUS_LIVE=true;
if(WHARFGUS_LIVE&&typeof WHARF2!=='undefined'&&WHARF2.on&&!/[?&#]wharfgus0\b/.test(location.search+location.hash))(()=>{
  let lastW=null,blobs=null;const WG={};window.__WHARFGUS=WG;
  const deckH=(x,z)=>{try{const h=WHARF2.W&&WHARF2.W.h(x,z);if(h!=null)return h;}catch(e){}try{return Math.max(0,IBMAP.groundAt(x,z));}catch(e){return 0;}};
  function place(){const W=WHARF2.W;if(!W)return;lastW=W;
    /* tour boat: home at the boat berth, tie up at the pontoon */
    try{const b=(W.berths||[]).find(b=>b.kind==='boat'),pt=W.spots.pontoon;if(b&&typeof BOAT!=='undefined'){BOAT.home={x:b.x,z:b.z};BOAT.dock={x:pt?pt[0]:b.x,z:pt?pt[1]:b.z};
      if(!BOAT.on&&!(window.__RACE&&__RACE.on)){BOAT.x=b.x;BOAT.z=b.z;BOAT.h=b.ang;BOAT.v=0;if(BOAT.g){BOAT.g.position.x=b.x;BOAT.g.position.z=b.z;BOAT.g.rotation.y=-b.ang;}}}}catch(e){console.warn('wharfgus boat',e);}
    /* Gus at the kiosk window */
    try{const k=W.spots.kiosk;if(k&&typeof gus!=='undefined'&&gus&&gus.mesh){const ox=gus.mesh.position.x,oz=gus.mesh.position.z;
      if(!blobs){blobs=[];scene.children.forEach(o=>{if(o.isMesh&&o!==gus.mesh&&Math.abs(o.position.x-ox)<.05&&Math.abs(o.position.z-oz)<.05&&o.position.y<.1)blobs.push(o);});}
      gus.x=k[0];gus.z=k[1];gus.mesh.position.x=k[0];gus.mesh.position.z=k[1];gus.gy=deckH(k[0],k[1]);
      blobs.forEach(o=>{o.position.x=k[0];o.position.z=k[1];o.position.y=gus.gy+.03;});}}catch(e){console.warn('wharfgus gus',e);}}
  WG.place=place;
  /* keep Gus on the deck (part 188-gusdesk sets his height from the island ground every 0.5 s) and follow a moved wharf */
  setInterval(()=>{try{if(!running||!WHARF2.W)return;if(WHARF2.W!==lastW)place();if(gus&&gus.mesh)gus.gy=deckH(gus.mesh.position.x,gus.mesh.position.z);}catch(e){}},200);
  /* Wharf Builder through Gus */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{for(let i=T.length-1;i>=0;i--){const t=T[i];
      if(t&&/^🛠️ Wharf Builder/u.test(t.label||'')){T.splice(i,1);if(typeof GUSDESK!=='undefined'&&GUSDESK.on){GUSDESK.list=(GUSDESK.list||[]).filter(x=>!/Wharf Builder/.test(x.label||''));GUSDESK.list.push({label:'🛠️ Wharf Builder · move, turn, decorate the jetty',act:t.act});}}}}catch(e){}return T;};
  /* no flat people on the wharf */
  const hid=new Set();
  setInterval(()=>{try{const W=WHARF2.W;if(!W||!running||typeof DIR4==='undefined')return;
    for(const m of DIR4){if(m===player.mesh)continue;const on=m.parent&&W.h(m.position.x,m.position.z)!=null;
      if(on&&!hid.has(m)){m.layers.set(31);hid.add(m);}else if(!on&&hid.has(m)){m.layers.set(0);hid.delete(m);}}}catch(e){}},200);
})();
