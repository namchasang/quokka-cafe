// ---------- How Rottnest works: an early main-story chapter that teaches the game (Look Lab ?howto, Paul 7 Dec 2026) ----------
// Paul: 'เนื้อเรื่องช่วงต้น เพิ่ม quest หลักอธิบายแนวทางการเล่นเกมนี้': run the café and grow the island freely; building needs wood, chopped at
// the Serpentine Falls camp; new menu dishes open with quests, crops and fish; talk to Gus to take a boat out fishing and sell the catch to the
// fishing boat. Three pieces:
//  1. Wood: at the camp, walk up to any big tree and chop it (+2 wood, each tree once a day). The stock is shared with the Island Builder in
//     localStorage 'qc-wood' (S.wood mirrors it for the save); the builder asks wood for houses (8) and shops (price/500, at least 4) while
//     'qc-wood-on' is set (lib/engines/editor/editor.js woodOf).
//  2. The fishing boat: a trawler moored off the jetty buys every fish in Kip's basket (6 coins each, +10%) when he comes alongside by boat.
//  3. The chapter: its own story line 'howto' (Island life), opened after the welcome chapter, giver Gus, 7 steps, tracked like any story.
var HOWTO_LIVE=true;/* live: Paul, 7 Dec 2026 'ขึ้นเกมได้' */
const HOWTO={on:(HOWTO_LIVE||/[?&#]howto\b/.test(location.search+location.hash))&&!/[?&#]nohowto\b/.test(location.search+location.hash),buyer:null};
if(HOWTO.on){
  try{localStorage.setItem('qc-wood-on','1');}catch(e){}
  const H=()=>{S.howto=S.howto||{};return S.howto;};
  const woodGet=()=>{try{return Math.max(0,+localStorage.getItem('qc-wood')||0);}catch(e){return S.wood||0;}};
  const woodSet=n=>{try{localStorage.setItem('qc-wood',String(n));}catch(e){}S.wood=n;};
  HOWTO.wood=woodGet;
  /* a save carries its wood to a new device: when the device has none, take the save's */
  setInterval(()=>{try{if(!running||typeof S==='undefined')return;const lw=woodGet();if(lw===0&&(S.wood||0)>0&&!H().woodSync){woodSet(S.wood);}H().woodSync=1;if(S.wood!==lw)S.wood=lw;}catch(e){}},2000);
  /* ---------- 1. chopping wood at the camp ---------- */
  function nearTree(){try{if(zoneOf(player.x)!=='srp'||!CAMPPARK.E)return null;const E=CAMPPARK.E,Sc=CAMPPARK.S,CX=CAMPPARK.CX,CZ=CAMPPARK.CZ;let best=-1,bd=2.4;
    E.trees.forEach((t,i)=>{const x=CX+t[0]*Sc,z=CZ+t[2]*Sc,d=Math.hypot(x-player.x,z-player.z);if(d<bd){bd=d;best=i;}});if(best<0)return null;const t=E.trees[best];return{i:best,x:CX+t[0]*Sc,z:CZ+t[2]*Sc};}catch(e){return null;}}
  function chop(t){const h=H(),d=RDAY();if(h.chopDay!==d){h.chopDay=d;h.chopped=[];}if(h.chopped.includes(t.i)){toast('Already chopped this one today. Try another tree.',2);return;}
    h.chopped.push(t.i);const n=woodGet()+2;woodSet(n);h.woodTotal=(h.woodTotal||0)+2;try{sfx&&sfx('pop');}catch(e){}popText('+2 🪵 wood ('+n+')',{x:player.x,y:2.2,z:player.z});save();}
  /* ---------- 2. the fishing boat that buys fish ---------- */
  /* Paul, 13 Dec 2026: 'เอาเรือ we buy fish ออกจาก map': no trawler while the Fresh Market buys the fish (it is only the fallback) */
  function buildBuyer(){if(HOWTO.buyer||typeof BOAT==='undefined'||!BOAT.dock)return;if(window.__FRESH&&__FRESH.on){HOWTO.buyer=null;HOWTO.noTrawler=1;return;}let spot=null;
    const other=[];try{(IBMAP.doc.biz||[]).forEach(b=>{other.push([-38-b.x/.855,-.5+b.z/.855]);});}catch(e){}
    for(let r=12;r<=30&&!spot;r+=2)for(let a=0;a<24&&!spot;a++){const t=a/24*6.283,x=BOAT.dock.x+Math.cos(t)*r,z=BOAT.dock.z+Math.sin(t)*r;try{if(landD(x,z)<-4||landD(x,z)===-9){let ok=true;for(let q=0;q<8;q++){const u=q/8*6.283;const d=landD(x+Math.cos(u)*4,z+Math.sin(u)*4);if(!(d<-2.5||d===-9)){ok=false;break;}}if(ok&&other.some(q=>Math.hypot(q[0]-x,q[1]-z)<14))ok=false;if(ok)spot={x,z};}}catch(e){}}
    if(!spot)return;const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)}),add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
    add(new THREE.BoxGeometry(6,1.1,2.2),M('#2f5a7a'),0,.2,0);add(new THREE.BoxGeometry(6.05,.18,2.25),M('#f2f0ea'),0,.8,0);add(new THREE.BoxGeometry(1.8,1.2,1.8),M('#f4f2ec'),-1.4,1.45,0);add(new THREE.BoxGeometry(1.9,.2,1.9),M('#c8443a'),-1.4,2.1,0);
    add(new THREE.CylinderGeometry(.06,.06,3.4,6),M('#d8d2c4'),1.2,2.4,0);const boom=add(new THREE.CylinderGeometry(.04,.04,2.6,6),M('#d8d2c4'),2,2.6,0);boom.rotation.z=1.1;
    add(new THREE.BoxGeometry(.9,.5,.7),M('#3a7ac8'),1.8,1.1,.5);add(new THREE.BoxGeometry(.9,.5,.7),M('#e8b030'),1.8,1.1,-.5);
    const sign=mk(96,20),sx=sign.getContext('2d');sx.fillStyle='#1d3a6e';sx.fillRect(0,0,96,20);sx.fillStyle='#ffd34d';sx.font='bold 11px monospace';sx.textAlign='center';sx.textBaseline='middle';sx.fillText('WE BUY FISH',48,11);
    const sp=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.5),new THREE.MeshBasicMaterial({map:ctex(sign),side:THREE.DoubleSide}));sp.position.set(-1.4,2.7,0);sp.scale.x=-1;g.add(sp);
    g.position.set(spot.x,-.1,spot.z);g.rotation.y=Math.atan2(BOAT.dock.x-spot.x,BOAT.dock.z-spot.z);g.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});scene.add(g);HOWTO.buyer={g,x:spot.x,z:spot.z};}
  function sellFish(){const n=(S.inv&&S.inv.fish)||0;if(!n){say([{who:'Skipper Dot',text:'G’day, Kip! Got any fish? Catch some round the island and bring them out here, we buy the lot.'}]);return;}
    const base=n*((CROPS.fish&&CROPS.fish.sell)||6),pay=Math.round(base*1.1);S.inv.fish=0;S.coins+=pay;S.earned=(S.earned||0)+pay;H().soldFish=(H().soldFish||0)+n;save();
    popText('+'+pay+' coins',{x:player.x,y:2.2,z:player.z});say([{who:'Skipper Dot',text:n+' fish! Lovely catch. That’s '+pay+' coins, a little extra for bringing them out to us.'}]);}
  (function wait(){try{if(running&&typeof BOAT!=='undefined'&&BOAT.dock){buildBuyer();if(HOWTO.buyer||HOWTO.noTrawler)return;}}catch(e){}setTimeout(wait,1500);})();
  setInterval(()=>{try{if(typeof BOAT!=='undefined'&&BOAT.on)H().boat=1;if(HOWTO.buyer){const t=performance.now()/1000;HOWTO.buyer.g.position.y=-.1+Math.sin(t*1.1)*.05;HOWTO.buyer.g.visible=zoneOf(camTarget.x)==='island';}}catch(e){}},200);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{
    const t=nearTree();if(t)T.push({x:t.x,z:t.z,r:2.6,label:'🪓 Chop wood (+2) · you have '+woodGet(),act:()=>chop(t)});
    const B=HOWTO.buyer;if(B&&typeof BOAT!=='undefined'&&BOAT.on&&Math.hypot(BOAT.x-B.x,BOAT.z-B.z)<7)T.push({x:BOAT.x,z:BOAT.z,r:4,label:'🐟 Sell your fish to the fishing boat',act:sellFish});
  }catch(e){}return T;};
  /* ---------- 3. the chapter ---------- */
  const at=(x,z,label)=>({x,z,label});
  const vanAt=()=>{try{const C=window.__CAMPFISH;const n=C&&C.npc;if(n&&n.x!=null)return at(n.x,n.z,'Marlo’s van · ride to the camp');const r=C&&C.van&&(C.van.root||C.van);if(r&&r.position)return at(r.position.x,r.position.z,'Marlo’s van · ride to the camp');}catch(e){}return null;};/* CF.npc is {x,z,m}, not a mesh (Paul, 14 Dec 2026: no pin on the Marlo step) */
  const CH={title:'How Rottnest works',giver:'Gus',coins:120,
    intro:'Kip, here’s how island life works. First the café: hire a helper so it runs while you’re out. Run your café and grow this island however you like. Building needs wood: Marlo drives up to the Serpentine Falls camp, chop trees there. New dishes open with quests, with crops you grow at Quokka Farm and with fish. And come see me: I’ll lend you a boat to go fishing, and the fishing boat out past the jetty buys your catch.',
    outro:'That’s the lot! Café, staff, wood, building, decorating, the farm and the map. Fish and boats are waiting whenever you like: come see me. The island is yours to build, Kip. Off you go!',
    steps:[
      ['Run the café: serve 5 tourists',{check:()=>(S.servedTotal||0)>=5,at:()=>({...IW(0,-1.65),label:'Café counter'})}],
      /* Paul, 13 Dec 2026: core systems first: hire staff so the café runs while Kip explores, then wood + the Island Builder */
      ['Hire your first café staff at Café HQ (tap your coins at the top right)',{check:()=>(S.staff||0)>0,at:()=>({...IW(0,-1.65),label:'Café HQ · tap your coins'})}],
      ['Ride with Marlo to Serpentine Falls and chop 6 wood',{check:()=>(H().woodTotal||0)>=6,at:()=>{if(zoneOf(player.x)==='srp'){const t=nearTreeAny();return t?at(t.x,t.z,'🪓 A big tree to chop'):null;}return vanAt();}}],
      ['Build something on the island with your wood (☰ Settings → Play → Island Builder)',{check:()=>{const n=ibCount();if(n==null)return false;if(H().ib0==null){H().ib0=n;return false;}return n>H().ib0;},at:()=>null}],
      /* Paul, 12 Dec 2026: teach the Café Builder here instead of the Island Builder; the crop step waited for the Quokka Farm map (back 13 Dec 2026) */
      ['Decorate the café front with the Café Builder (tap 🎨 Café Builder at the café)',{check:()=>{const n=(S.cafeDeco||[]).length;if(H().cd0==null){H().cd0=n;return false;}return n>H().cd0;},at:()=>{try{const p=IW(4.2,-.6);return at(p.x,p.z,'🎨 Café Builder');}catch(e){return null;}}}],
      /* Paul, 13 Dec 2026 'เปิด': the crop step is back now Quokka Farm is live: plant, water and harvest one crop in the farm */
      ['Grow a crop at Quokka Farm: plant, water and harvest it (the garden hut by the café takes you there)',{check:()=>!!H().harvested||!(window.__FARM&&__FARM.on),at:()=>{try{
        let i=S.plots.findIndex((p,j)=>p&&p.g>=CROPS[p.k].days&&PLOTS[j]&&PLOTS[j].x<1e4),lb='Harvest';if(i<0){i=S.plots.findIndex((p,j)=>p&&!p.w&&PLOTS[j]&&PLOTS[j].x<1e4);lb='Water';}
        if(i<0){i=S.plots.findIndex((p,j)=>p&&PLOTS[j]&&PLOTS[j].x<1e4);lb='Growing · sleep or wait a day';}if(i<0){i=S.plots.findIndex((p,j)=>!p&&PLOTS[j]&&PLOTS[j].x<1e4);lb='Plant seeds';}
        if(i<0)return null;return at(PLOTS[i].x,PLOTS[i].z+1.05,lb);}catch(e){return null;}}}],
      /* Paul, 13 Dec 2026: fishing, boats and selling fish moved to the side quest 'Gone Fishing' (Gus); core systems stay here */
      /* Paul, 13 Dec 2026: teach the map (where Kip can go, what is still locked) */
      ['Open the map and see where you can travel (Map in the ring menu)',{check:()=>!!H().mapSeen,at:()=>null}]]};
  function nearTreeAny(){try{const E=CAMPPARK.E,Sc=CAMPPARK.S,CX=CAMPPARK.CX,CZ=CAMPPARK.CZ;let b=null,bd=1e9;E.trees.forEach(t=>{const x=CX+t[0]*Sc,z=CZ+t[2]*Sc,d=Math.hypot(x-player.x,z-player.z);if(d<bd&&d>1){bd=d;b={x,z};}});return b;}catch(e){return null;}}
  const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();if(!D.howto)D.howto={name:'Island life',short:'Island life',chapters:[CH]};return D;};
  STORY_ORDER.splice(1,0,'howto');
  const _so=storyOpen;storyOpen=function(a){if(a==='howto')return !!(S.story&&S.story.island>=1);return _so(a);};
  const _st=storyTarget;storyTarget=function(a){if(a!=='howto')return _st(a);const c=storyChap('howto');if(!c)return null;const s=chapSteps(c).find(x=>!stepDone(x));return s?stepTarget(s):null;};
  /* the intro: Gus tells it once the welcome chapter is done */
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;S.storyIntro=S.storyIntro||{};if(!storyOpen('howto')||S.storyIntro['howto:0']||((S.story||{}).howto||0)>0)return;
    S.storyIntro['howto:0']=1;H().b0=null;save();say([{who:'Gus',text:CH.intro},{who:'New chapter',text:'Island life · '+CH.title+'. Open Quests to track it, then tap Take me there.'}]);}catch(e){}},1500);
  /* after step 1 (Paul, 7 Dec 2026: 'หลังเสิร์ฟกาแฟเสร็จแล้วให้บอกเรื่องการจ้างพนักงาน และ upgrade ร้าน'): Gus tells Kip about café staff and
     café upgrades once, then Café HQ opens on its main page */
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;const h=H();if(h.toldStaff||!S.storyIntro||!S.storyIntro['howto:0']||((S.story||{}).howto||0)>0)return;
    if((S.servedTotal||0)<5)return;h.toldStaff=1;save();
    say([{who:'Gus',text:'Five happy tourists already! When the café gets busy, you don’t have to do it all yourself.'},
      {who:'Gus',text:'Tap your coins at the top right to open Café HQ. On its Wish list you can hire café staff, 50 coins each and up to 3. They make the coffee, plate the lamingtons and serve tourists for you.'},
      {who:'Gus',text:'Café HQ also upgrades the café (more tables, more customers, more coins), changes its style, and opens the Café Builder and the Deco Shop to dress it up.'}],
      ()=>{try{hqTab='main';openCafe();}catch(e){}});}catch(e){}},1500);
  /* ---------- the map lesson (Paul, 13 Dec 2026) ---------- */
  const curIs=re=>{try{if(((S.story||{}).howto||0)>0||!S.storyIntro||!S.storyIntro['howto:0'])return false;const c=storyChap('howto');const st=c&&chapSteps(c).find(x=>!stepDone(x));return !!(st&&re.test(st[0]));}catch(e){return false;}};
  {const _hv=harvest;harvest=function(i){const r=_hv.apply(this,arguments);try{if(curIs(/^Grow a crop/)&&!H().harvested){H().harvested=1;save();}}catch(e){}return r;};}
  function ibCount(){try{const D=IBMAP.doc;if(!D)return null;return['bld','biz','props','trees','paths','roads'].reduce((a,k)=>a+((D[k]||[]).length),0);}catch(e){return null;}}
  {const _b3=buildTargets;buildTargets=function(){const T=_b3.apply(this,arguments);try{if(false&&zoneOf(player.x)==='island'&&!VISIT&&curIs(/^Build something on the island/)){/* Paul, 14 Dec 2026: the Island Builder opens from Settings, no tap point by the café */const p=IW(-3.6,-.6);
      T.push({x:p.x,z:p.z,r:2,label:'🏗️ Island Builder · build with your wood ('+woodGet()+')',act:()=>say([{who:'Gus',text:'The Island Builder is where Rottnest grows. Houses and shops cost coins and wood, paths and trees are cheap. Build one thing, then come back.'}],()=>{try{save();}catch(e){}location.href='./lib/engines/editor/player.html?from=game&slot='+SLOT;})});}}catch(e){}return T;};}
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;const h=H();if(h.toldFree||(S.staff||0)<1||!S.storyIntro||!S.storyIntro['howto:0'])return;h.toldFree=1;save();
    say([{who:'Gus',text:'Your first helper is on the job! Staff take orders, make them and serve while you’re away, and the till keeps filling.'},{who:'Gus',text:'So the café is in good hands, Kip. Off you go and explore: the camp, the farm, and further once the story takes you.'}]);}catch(e){}},1500);
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;if(S.cafeHowTold||(S.servedTotal||0)>0||zoneOf(player.x)!=='island')return;
    S.cafeHowTold=1;save();say([{who:'Gus',text:'Running a café is easy, Kip. Tourists order at your counter: the bubble shows what they want.'},{who:'Gus',text:'Coffee comes from the coffee machine, lamingtons from the cake case: tap Make there, then tap Serve at the counter. Quick service means bigger tips!'}]);}catch(e){}},1500);
  let mapTold=false;
  {const _om=openMap;openMap=function(){const r=_om.apply(this,arguments);try{if(curIs(/^Open the map/)&&!H().mapSeen){H().mapSeen=1;mapTold=true;save();}}catch(e){}return r;};}
  setInterval(()=>{try{if(!mapTold||!running||overlay||transit||dlgOpen())return;mapTold=false;
    say([{who:'Gus',text:'That’s your island map. Your quest pin and the 🧭 Take me there button always show the way.'},
      {who:'Gus',text:'Where you can go right now: Rottnest, of course. Serpentine Falls with Marlo’s van, any time. Brick Town, by ferry to Fremantle Station and the train from Platform 2: Ruby’s brickworks are your next job.'},
      {who:'Gus',text:'Still locked: Fremantle town needs the Perth Pass, and Perth City, Victoria Park and the airport open later. Station gates tell you when a town is closed.'},
      {who:'Gus',text:'Main story quests move you along; side quests come from folk you meet. Check Quests in the ring menu any time.'}]);}catch(e){}},1200);
  window.__HOWTO=HOWTO;
}
