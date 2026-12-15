// ---------- Cinematic showcase (Paul, 15 Dec 2026; ?cine / key C): moves the real game camera and records the real canvas ----------
// Module: lib/cinematic/191-cinematic-camera.js (separate file, loaded on demand). The only edit elsewhere is one line at the end of
// updateCamera() in part 069 (QuokkaCinematic.hook()). Routes only for scenes that exist in this build; no scenery is made here.
const CINE_LIVE=/[?&#]cine\b/.test(location.search+location.hash)||localStorage.getItem('qc-cine')==='1';
if(/[?&#]cine\b/.test(location.search+location.hash))try{localStorage.setItem('qc-cine','1');}catch(e){}
if(/[?&#]nocine\b/.test(location.search+location.hash))try{localStorage.removeItem('qc-cine');}catch(e){}
window.__CINE={on:false,routes:{},walk:null};
if(CINE_LIVE&&!/[?&#]nocine\b/.test(location.search+location.hash))(function(){
  const C=window.__CINE;
  const tap=re=>{const t=(typeof buildTargets==='function'?buildTargets():[]).find(x=>re.test(x.label||''));if(t&&t.act){t.act();return true;}return false;};
  const hasT=re=>(typeof buildTargets==='function'?buildTargets():[]).some(x=>re.test(x.label||''));
  /* walk Kip with the real walk stick (joyV), never by setting x/z: stops within 0.4 of the spot */
  let wt=null;
  C.walk=(x,z)=>{wt={x,z};if(!C._iv)C._iv=setInterval(()=>{if(!wt||!running){joyId=null;joyV={x:0,y:0};return;}
      const dx=wt.x-player.x,dz=wt.z-player.z,d=Math.hypot(dx,dz);if(d<.4){wt=null;joyId=null;joyV={x:0,y:0};return;}
      const cy=Math.cos(yaw),sy=Math.sin(yaw),wx=dx/d,wz=dz/d;let mx=wx*cy-wz*sy,mz=wx*sy+wz*cy;if(MIR)mx=-mx;joyId='cine';joyV={x:mx,y:mz};},50);};
  C.stopWalk=()=>{wt=null;joyId=null;joyV={x:0,y:0};};
  C.arrived=()=>!wt;
  const P=()=>({x:player.x,y:player.y||0,z:player.z});
  const install=()=>{
    const Q=window.QuokkaCinematic;
    Q.init({camera,renderer,mirror:()=>MIR,player:P,uiSelectors:[],
      onStart:()=>{C.studio0=document.body.classList.contains('studio');document.body.classList.add('studio');},
      onRestore:()=>{C.stopWalk();if(!C.studio0&&!STUDIO)document.body.classList.remove('studio');}});
    const R=C.routes;
    Object.keys(R).forEach(k=>Q.define(k,R[k]));
    C.on=true;
  };
  const s=document.createElement('script');s.src='lib/cinematic/191-cinematic-camera.js';s.onload=()=>{const w=setInterval(()=>{if(running&&typeof camera!=='undefined'){clearInterval(w);try{install();}catch(e){console.warn('[cine]',e);}}},500);};document.head.appendChild(s);
  C.R=(name,label,status,shots,extra)=>{C.routes[name]=Object.assign({label,status,shots},extra||{});};
  C.tap=tap;C.hasT=hasT;
})();
/* ---- routes: game coordinates measured in the live build (15 Dec 2026); a route with no shots stays disabled ---- */
if(window.__CINE&&window.__CINE.R)(function(){
  const C=window.__CINE,R=C.R;
  const cafeC=()=>{const o=IW(0,2.9);return[o.x,0,o.z];};
  const homeC=()=>{const K=window.__KIPHOME;return[K.x,0,K.z];};
  const roomC=()=>{const Q=window.__QSHED;return[Q.CX,0,Q.CZ];};
  R('rottnest','Rottnest Island · Kip’s café and the jetty','IMPLEMENTED',[
    {name:'Café reveal',duration:9000,orbit:{center:cafeC,radius:21,from:215,to:150,height:7,lookY:2.2},fov:32},
    {name:'Along the front',duration:8000,orbit:{center:cafeC,radius:11,from:150,to:95,height:4.5,lookY:1.2},fov:34},
    {name:'Kip at the café',duration:7000,follow:{offset:[5,5,9],look:[0,1,0]},fov:34}]);
  R('theShedExterior','Kip’s Home (Quokka Shed) · exterior','IMPLEMENTED',[
    {name:'Reveal',duration:8000,orbit:{center:homeC,radius:13,from:-55,to:10,height:5.5,lookY:1.4},fov:34},
    {name:'Door and porch',duration:7000,orbit:{center:homeC,radius:8,from:10,to:-30,height:3,lookY:1.3},fov:36}]);
  R('theShedInterior','Quokka Shed · walk in and look round','IMPLEMENTED',[
    {name:'Kip walks to the house',duration:5000,until:()=>C.arrived(),maxWait:45000,follow:{offset:[5,5,9],look:[0,1,0]},fov:34,do:()=>{const d=window.__KIPHOME.door();C.walk(d.x,d.z+1.4);}},
    {name:'Kip goes inside',duration:3000,until:()=>zoneOf(player.x)==='qshed',maxWait:25000,follow:{offset:[4,4.5,7],look:[0,1,0]},fov:34,do:()=>{C.tap(/Kip.s Home/);}},
    {name:'Room',duration:8000,orbit:{center:roomC,radius:8,from:-20,to:25,height:6,lookY:.8},fov:36},
    {name:'Slow turn',duration:8000,orbit:{center:roomC,radius:6.5,from:25,to:-40,height:5,lookY:.9},fov:36}],
    {after:()=>{try{if(zoneOf(player.x)==='qshed')window.__QSHED.leave();}catch(e){}}});
  R('theShedDecorating','Quokka Shed · decorating','PARTIAL',[]);
  R('fremantleTrain','Fremantle Station · gate, platform and boarding','IMPLEMENTED',[
    {name:'Forecourt',duration:5000,until:()=>zoneOf(player.x)==='r2fre',maxWait:40000,follow:{offset:[4,5,9],look:[0,1,0]},fov:34,do:()=>{try{RAIL2.enter('fre');}catch(e){}}},
    {name:'Tap on at the gate',duration:4000,until:()=>player.z<1,maxWait:20000,follow:{offset:[4,4.5,8],look:[0,1,0]},fov:34,do:()=>{C.tap(/Gate/);}},
    {name:'Onto the platform',duration:5000,until:()=>C.arrived(),maxWait:20000,follow:{offset:[5,4.5,8],look:[0,1,0]},fov:34,do:()=>{C.walk(2123,-.6);}},
    {name:'Waiting for the train',duration:4000,until:()=>C.hasT(/Board/),maxWait:150000,follow:{offset:[7,4,9],look:[0,1,0]},fov:34},
    {name:'Boarding and the ride',duration:12000,until:()=>zoneOf(player.x)==='r2vp',maxWait:90000,follow:{offset:[5,4,8],look:[0,1,0]},fov:34,do:()=>{try{RAIL2.trip('fre','vp');}catch(e){console.warn(e);}}}],
    {});
  R('toadtrip','Toadtrip · outfit customisation','NOT IMPLEMENTED',[]);
  R('vehicleDriving','Vehicle driving','PARTIAL',[]);
  R('fishing','Fishing','PARTIAL',[]);
  R('timbertown','Timbertown','PARTIAL',[]);
  R('followKip','Follow Kip (you play, the camera follows)','IMPLEMENTED',[
    {name:'Follow Kip · 60 s',duration:60000,follow:{offset:[6,6,10],look:[0,1,0]},fov:34}]);
})();
