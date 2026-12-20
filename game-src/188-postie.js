/* Postie Ken (Paul, 13 Dec 2026: 'ผู้เล่นทั่วไป ให้คุยกับ postie ที่จะมีทุกเมืองใน map คุยแล้วเสียตัง $100 ก็จะเลือกเดินทางไป map อื่นได้ทันที
   postie เป็น Koala NPC ใหม่ ... มีระบบนี้แนะนำในเกมเมื่อผู้เล่นเดินทางไปถึงแล้วเปิด map นั้นครั้งแรก').
   A koala postie in a red postal cap with a satchel stands by a red post box in every open town (Rottnest, Serpentine Falls, Brick Town,
   Fremantle, Brick Outpost; Timber Town when it is live). Talk -> pick another open town -> pay POSTIE.fare (100 coins) -> fade, Kip lands there.
   Only towns the player could reach anyway are offered (registry lock, Perth Pass, quest locks). The first time Kip opens the map in a town
   that has a postie, Ken explains the service when the map closes (S.postieTip[zone]). ?nopostie = off. window.__POSTIE */
const POSTIE={on:!/[?&#]nopostie\b/.test(location.search+location.hash),fare:100,name:'Postie Ken',
  TOWNS:['island','srp','brk','freo','outpost','timber','r2fre'],built:{},M:{}};window.__POSTIE=POSTIE;
if(POSTIE.on){
  const T=(f,d)=>{try{return f();}catch(e){return d;}};
  const nameOf=id=>T(()=>{const m=WREG.get(id);return m&&m.name&&m.name.en||id;},id);
  /* is this town open for this player right now (never the one Kip is in) */
  /* the trip to Fern Falls is free (Paul, 16 Dec 2026: 'postie ken เดินทางมา fern falls ได้ฟรี') */
  const fareOf=t=>(t==='fern'||(window.__VIP&&__VIP.active()))?0:POSTIE.fare;POSTIE.fareOf=fareOf;
  const LOCKQ=/[?&#]edgelock\b/.test(location.search+location.hash);/* all maps open unless ?edgelock (Paul, 19 Dec 2026) */
  function canGo(id){if(id==='island')return true;const m=T(()=>WREG.get(id),null);if(!m)return false;/* GM accounts can go to every town (Paul, 14 Dec 2026: 'ของ GM เปิดทุก map') */if(T(()=>isGM(),false))return true;
    if(m.status&&m.status!=='live'&&!(id==='timber'&&T(()=>EDGES.ok('timber'),false))&&!(id==='fern'&&T(()=>EDGES.ok('fern'),false)))return false;
    /* Fern Falls opens once Kip has walked in from Salt Lake or Mill Lake (Paul, 16 Dec 2026) */if(LOCKQ&&id==='fern'&&!(S.edgeOpen&&S.edgeOpen.fern))return false;
    if(id==='outpost'&&T(()=>OUTPOST.locked(),false))return false;
    /* Timber Town stays locked until its story line opens it (Paul, 14 Dec 2026: a new game showed it open for a GM account) */if(LOCKQ&&id==='timber'&&!(S.edgeOpen&&S.edgeOpen.timber))return false;
    return T(()=>WREG.open(id),false);}
  /* where the postie stands in each town (world coords) */
  function spotFor(z){try{
    if(z==='island'){{const q=IBMAP.gp&&IBMAP.gp('gp_postie');if(q)return[q.x,q.z];}/* on the wharf plaza by a lantern (Paul, 13 Dec 2026: 'ย้าย postie ken ไปยืนแถวๆ wharf plaza') */
      const W=window.__WPZ,sl=W&&W.slab;if(sl){/* the lantern corner at the top of the screen (smallest z), same column as the first spot (Paul, 13 Dec 2026: 'ย้าย ken ขึ้นไปข้างบนติดเสาไฟ') */
        const at=(du,dv)=>[sl.c0[0]+sl.ux*du+sl.vx*dv,sl.c0[1]+sl.uz*du+sl.vz*dv],A=sl.DEP/2-1.05,B=sl.WID/2-1.2,first=at(A,B);
        /* Paul, 13 Dec 2026 ('ย้าย postie ken กับตู้ไปรษณีย์ มาไว้ตรงที่ kip ยืนอยู่'): the seaward corner by the boardwalk, top of the screen (smallest z) */const sea=[[-A,B],[-A,-B]].map(q=>at(q[0],q[1]));return sea.sort((p,q)=>p[1]-q[1])[0];}
      const p=IW(3.6,4.6);const f=freeNear(p.x,p.z);return[f[0],f[1]];}
    if(z==='srp'){/* beside the north gate to Jarrah Forest (Paul, 14 Dec 2026: 'ย้าย ken ไปไว้ข้างบนตรงทางเข้าไปอีก map ทางเหนือ') */
      try{const E=window.EDGES||window.__EDGES,g=E&&E.gates.find(q=>q.k==='srp'&&q.to==='sjar'),at=g&&E.place&&E.place(g),K=TRIPS.srp.K;
        /* Paul, 15 Dec 2026: 'ให้ ken ไปยืนทางซ้ายของป้าย jarrah forest': screen-left of the sign, whichever world side that is (the scene is mirrored) */
        const sx=(x,zz)=>{try{const v=new THREE.Vector3(x,0,zz).applyMatrix4(scene.matrixWorld).project(camera);return v.x;}catch(e){return 0;}};
        if(at){const b=sx(at[0],at[1]),c=[[3,1.2],[-3,1.2],[4,2.4],[-4,2.4],[2.4,3.4],[-2.4,3.4]].sort((p,q)=>sx(at[0]+p[0],at[1]+p[1])-sx(at[0]+q[0],at[1]+q[1]));
        for(const [dx,dz] of c){const x=at[0]+dx,zz=at[1]+dz;if(sx(x,zz)>=b-.01)continue;if(K.walk(x,zz)&&K.walk(x+1,zz)&&K.walk(x-1,zz)&&K.walk(x,zz+1))return[x,zz];}}
        if(at)for(const [dx,dz] of [[3,1.8],[-3,1.8],[3.6,3],[-3.6,3],[2.4,3.4],[-2.4,3.4]]){const x=at[0]+dx,zz=at[1]+dz;if(K.walk(x,zz)&&K.walk(x+1,zz)&&K.walk(x-1,zz)&&K.walk(x,zz+1))return[x,zz];}}catch(e){}}
    if(z==='srp'&&typeof CAMPPARK!=='undefined'&&CAMPPARK.CK){/* Serpentine camp: on the open north-west side of the fire, not in front of the tent (Paul's tent check, 13 Dec 2026: the post box stood in the tent's doorway) */
      const f=CAMPPARK.CK.root.position,K=TRIPS.srp.K;for(const [dx,dz] of [[-4.6,-4.4],[-5.4,-3.6],[-4,-6.4],[-6.2,-5.2]]){const x=f.x+dx,zz=f.z+dz;if(K.walk(x,zz)&&K.walk(x+1,zz)&&K.walk(x-1,zz))return[x,zz];}}
    if(z==='r2fre'&&TRIPS[z]&&TRIPS[z].K){/* Fremantle Station forecourt, left of the gates (Paul, 19 Dec 2026: 'เพิ่ม postie ken ใน map fremantle station') */const K=TRIPS[z].K,cx=K.arrive[0];
      for(const [dx,zz] of [[-4.8,4.7],[-5.6,4.7],[-6.4,4.7],[-4.8,5.2],[-3.6,5.2]]){const x=cx+dx;if(!K.walk||K.walk(x,zz)||K.walk(x+1,zz))return[x,zz];}return[cx-4.8,4.7];}
    if(TRIPS[z]&&TRIPS[z].K&&TRIPS[z].K.arrive){const a=TRIPS[z].K.arrive,K=TRIPS[z].K;
      for(const [dx,dz] of [[2.8,-1.2],[-2.8,-1.2],[2.6,1.6],[-2.6,1.6],[4,0],[-4,0]]){const x=a[0]+dx,zz=a[1]+dz;if(!K.walk||K.walk(x,zz))return[x,zz];}return[a[0]+2,a[1]];}
    const s=(SAFE_SPOTS[z]||[])[0];if(s){const f=freeNear(s[0]+2.6,s[1]);return[f[0],f[1]];}}catch(e){}return null;}
  /* the koala and his red post box */
  function build(z){if(POSTIE.built[z])return;const p=spotFor(z);if(!p)return;POSTIE.built[z]=1;const g=new THREE.Group();g.name='postie_'+z;if(z==='island')try{const q=IBMAP.gp('gp_postie');if(q)g.rotation.y=q.r;else IBMAP.gpSave('gp_postie',p[0],p[1],0);}catch(e){}
    const y=T(()=>groundY(p[0],p[1]),0);g.position.set(p[0],y,p[1]);scene.add(g);g.traverse(o=>{o.__islKeep=1;});
    const red=new THREE.MeshLambertMaterial({color:0xc8302a}),dk=new THREE.MeshLambertMaterial({color:0x2a2a2a}),wh=new THREE.MeshLambertMaterial({color:0xf4efe2});
    const box=new THREE.Mesh(new THREE.CylinderGeometry(.32,.34,1.05,14),red);box.position.set(.75,.52,-.2);box.castShadow=true;g.add(box);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.34,14,8,0,Math.PI*2,0,Math.PI/2),red);cap.position.set(.75,1.05,-.2);g.add(cap);
    const slot=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.06),dk);slot.position.set(.75,.86,.12);g.add(slot);
    const plate=new THREE.Mesh(new THREE.BoxGeometry(.26,.16,.02),wh);plate.position.set(.75,.62,.14);g.add(plate);
    const foot=new THREE.Mesh(new THREE.CylinderGeometry(.38,.4,.08,14),dk);foot.position.set(.75,.04,-.2);g.add(foot);
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.bob));sp.name='Ken';sp.role=POSTIE.name;
      sp.cloth=Object.assign({},sp.cloth,{shirt:'#2f4f8a',pat:'plain',trim:'#c8302a',apron:null,pants:'#2a3550',shorts:true});
      sp.hat={k:'cap',c:'#c8302a',b:'#8a1e1a'};sp.acc=Object.assign({},sp.acc,{bag:'#7a4a2a',scarf:null});
      if(z==='brk')sp.acc.hivis=true;
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh)q.castShadow=true;});
      C.root.scale.setScalar(1.45*.95/(sp.h||1.6));g.add(C.root);POSTIE.M[z]={g,C,x:p[0],z:p[1]};}catch(e){console.warn('postie',e);POSTIE.M[z]={g,C:null,x:p[0],z:p[1]};}
    try{colliders.push({x:p[0]+.75,z:p[1]-.2,r:.45});}catch(e){}}
  let lt=performance.now();setInterval(()=>{try{if(!running)return;const z=zoneOf(player.x);if(POSTIE.TOWNS.includes(z)&&!POSTIE.built[z]){
      if((z==='island'&&(!(window.__WPZ&&__WPZ.on!==false&&typeof WHARFPLAZA_LIVE!=='undefined'&&WHARFPLAZA_LIVE)||__WPZ.slab||performance.now()>90000))||(z!=='island'&&((TRIPS[z]&&TRIPS[z].built)||SAFE_SPOTS[z])))build(z);}
    const m=POSTIE.M[z],nw=performance.now(),dt=Math.min(.2,(nw-lt)/1000);lt=nw;
    if(m&&m.C){m.C.update(dt,0);const dx=player.x-m.x,dz=player.z-m.z;if(Math.hypot(dx,dz)<6)m.C.root.rotation.y+=(Math.atan2(dx,dz)-m.C.root.rotation.y)*.15;}}catch(e){}},100);
  /* the travel card */
  function close(){const o=document.getElementById('postOv');if(o)o.remove();if(overlay==='postie')overlay=null;}
  function open(){const here=zoneOf(player.x);S.postie=S.postie||{};
    const first=!S.postie.met;S.postie.met=1;
    const show=()=>{close();overlay='postie';const list=POSTIE.TOWNS.filter(t=>t!==here&&T(()=>WREG.get(t),null)&&(t==='island'||T(()=>WREG.get(t).status==='live',false)||(t==='timber'&&T(()=>EDGES.ok('timber'),false))||(t==='fern'&&T(()=>EDGES.ok('fern')&&window.__FERN&&(__FERN.live||EDGES.gm()),false))));
      const o=document.createElement('div');o.id='postOv';o.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(30,20,10,.35)';
      const rows=list.map(t=>{const ok=canGo(t);return`<button type="button" data-t="${t}" ${ok?'':'disabled'} style="display:flex;justify-content:space-between;align-items:center;width:100%;margin:5px 0;padding:10px 12px;border:0;border-radius:12px;font:700 14px system-ui;cursor:${ok?'pointer':'default'};background:${ok?'#fbe7b8':'#e8e0d0'};color:${ok?'#3a2410':'#8a7a6a'}"><span>${ok?'📮':'🔒'} ${nameOf(t)}</span><span>${ok?(fareOf(t)?fareOf(t)+' coins':'free'):'not open yet'}</span></button>`;}).join('');
      o.innerHTML=`<div style="width:min(360px,92vw);background:#fbf4e4;border:3px solid #8a5a32;border-radius:18px;padding:14px 16px;box-shadow:0 8px 24px #0006;font:14px system-ui;color:#3a2614">
        <div style="font:800 17px system-ui;margin-bottom:2px">📮 ${POSTIE.name} · Post Run</div>
        <div style="opacity:.8;margin-bottom:6px">Hop on my mail run to another town. ${POSTIE.fare} coins a trip · you have ${S.coins} coins.</div>${rows||'<div>No other town is open yet.</div>'}
        ${homeRow(here)}<button type="button" id="postX" style="margin-top:8px;width:100%;padding:9px;border:0;border-radius:12px;background:#c8b08a;color:#3a2410;font:700 14px system-ui;cursor:pointer">Maybe later</button></div>`;
      document.body.appendChild(o);o.querySelector('#postX').onclick=close;{const hb=o.querySelector('#postHome');if(hb)hb.onclick=()=>{setHome(here);show();};}o.addEventListener('click',e=>{if(e.target===o)close();});
      o.querySelectorAll('button[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(!canGo(t))return;if(fareOf(t)&&!pay(fareOf(t)))return;close();go(t);});};
    if(first)say([{who:POSTIE.name,text:'G’day! Ken’s the name, post’s the game. I run the mail between every town that’s open to you.'},
      {who:POSTIE.name,text:'For '+POSTIE.fare+' coins you can ride along with the mailbags and be there in a jiffy. Where to?'}],show);else show();}
  POSTIE.open=open;
  /* Start point (Paul, 20 Dec 2026: 'เมนูของ Ken มีปุ่มเพิ่ม "📍 ตั้งเป็นจุดเริ่มเกม" ได้ในทุกเมืองที่ Ken อยู่ ขึ้นเกมจริง'): free, saved as S.home (cloud save too).
     Part 188-rail2's start move reads it: the game opens in that town by Ken's post box; a town that is locked by then falls back to Fremantle Station. No S.home = Fremantle Station. */
  const homeOf=()=>T(()=>S.home||'r2fre','r2fre');POSTIE.homeOf=homeOf;
  function setHome(z){S.home=z;try{save();}catch(e){}toast('📍 Start point saved',2.2);}
  POSTIE.setHome=setHome;
  function homeRow(here){const h=homeOf(),is=h===here||(here==='r2fre'&&!S.home);
    return '<div style="margin-top:8px;padding:8px 10px;border-radius:12px;background:#efe3c6;font:13px system-ui">'+(is?'<div style="font-weight:700">📍 This town is your start point ✓</div>':
      '<div style="margin-bottom:6px"><span>Start point now:</span> <b>'+nameOf(h)+'</b></div><button type="button" id="postHome" style="width:100%;padding:9px;border:0;border-radius:10px;background:#3f7a4a;color:#fff;font:700 14px system-ui;cursor:pointer">📍 Set as my start point</button>')+
      '<div style="opacity:.75;margin-top:5px;font-size:12px">When you open the game, Kip starts here by my post box. Free.</div></div>';}
  /* landing: same arrival spots the towns use */
  function go(t,quiet){const nm=nameOf(t);transit=true;fadeTarget=.95;try{if(window.__SCENES&&__SCENES.on&&__SCENES.show)__SCENES.show(t==='brk'?'brk':t,9000,true);}catch(e){}/* Paul, 15 Dec 2026: painting while the new map loads */setTimeout(()=>{try{
      if(t==='brk'&&window.__BRICK&&__BRICK.enter){fadeTarget=0;transit=false;__BRICK.enter();try{if(window.__SCENES&&__SCENES.hide)__SCENES.hide(1400);}catch(e){}return;}
      let X,Z;if(t==='island'){const p=IW(0,2.9);const f=freeNear(p.x,p.z);X=f[0];Z=f[1];}
      else if(TRIPS[t]){tripEnsure(t);const K=TRIPS[t].K;X=K.arrive[0];Z=K.arrive[1];if(t==='r2fre'){Z=4.2;}/* forecourt, outside the gates, like the ferry */}
      else{const s=(SAFE_SPOTS[t]||[])[0];const f=freeNear(s[0],s[1]);X=f[0];Z=f[1];}
      player.carry=null;player.lying=false;player.x=X;player.z=Z;player.bike=!!(player.bike&&!/^(farm|qshed|r2|fmkt|airarr)/.test(zoneOf(X)));try{player.mesh.position.set(X,groundY(X,Z),Z);}catch(e){}
      if(!quiet)S.time+=30;updateCamera(0,true);try{if(window.__SCENES&&__SCENES.hide)__SCENES.hide(1400);}catch(e){}try{hideOverlays();}catch(e){}S.seenZ=S.seenZ||{};S.seenZ[zoneOf(X)]=1;}catch(e){console.warn('postie go',e);}
    fadeTarget=0;transit=false;if(!quiet)toast('📮 Arrived in '+nm+' with the mail',2.2);try{save();}catch(e){}},quiet?60:900);}
  POSTIE.go=go;POSTIE.canGo=canGo;
  /* tap point */
  {const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{const z=zoneOf(player.x),m=POSTIE.M[z];
    if(m)TT.push({x:m.x,z:m.z+.9,r:1.8,label:'📮 Postie Ken · travel',act:open});}catch(e){}return TT;};}
  /* the tip: first time the map is opened in a town with a postie, Ken explains when the map closes */
  {let pend=null;const _om=openMap;openMap=function(){const r=_om.apply(this,arguments);try{const z=zoneOf(player.x);S.postieTip=S.postieTip||{};
      if(POSTIE.M[z]&&!S.postieTip[z]){S.postieTip[z]=1;pend=z;}}catch(e){}return r;};
    setInterval(()=>{try{if(pend&&!overlay&&running){const z=pend;pend=null;const nm=nameOf(z);
      say([{who:POSTIE.name,text:'Looking at the map? Handy! There’s a post box like mine in every town you can visit.'},
        {who:POSTIE.name,text:'I’m right here in '+nm+' by the red post box. Talk to me and I’ll take you to any open town for '+POSTIE.fare+' coins.'}]);}}catch(e){}},700);}
  console.log('POSTIE: on');
}
