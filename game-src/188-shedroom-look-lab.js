// ---------- Quokka Shed: a little home on the farm's left with a room to decorate, and Kupt the Botanist (Look Lab ?shedroom; Paul, 13 Dec 2026) ----------
// 'เพิ่ม shed เข้าไปทางซ้ายของ map เป็น submap อีกที พอกดแล้วให้เป็นเข้าไปข้างในบ้าน แล้วตกแต่งห้องในบ้านได้ ของแต่งซื้อจาก decoshop หรือทำเควสสร้างเฟอนิเจอร์ที่เมืองชื่อ Timber Town
//  เพิ่ม npc ใน map ชื่อ Kupt The Botanist ที่ให้คำแนะนำเรื่องเพาะปลูก กับคุยเพื่อเข้าหน้าต่างตกแต่ง quokka shed'
// - On the farm (zone 'farm'), a painted Quokka Shed (Garden Engine shed, home:true) stands on the left of the yard; '🏠 Enter Quokka Shed' at its door.
// - Inside is its own sub-map (zone 'qshed', x 2960-3040): a cutaway room (walls toward the camera hide), floorboards, windows, warm lamp.
// - The room is decorated with Deco Kit pieces: the new Quokka Shed furniture (cat 'home', room:1) bought in the Deco Shop, café pieces,
//   and Timber Town furniture (tt:1, quest pieces; Timber Town quests are a later map, so they show as locked for now).
//   Storage is the café's (S.cafeInv): a piece from storage is free, a new one costs its price; 📦 puts a piece back. Saved in S.shedDeco {k,x,z,r,c}.
// - Kupt the Botanist (Anime koala, straw hat, green apron) stands by the shed: growing tips, and 'Decorate the Quokka Shed'.
// - Outside look (Paul, 13 Dec 2026: 'แต่งตัวภายนอกอาคาร พวกผิวอาคาร หลังคา หน้าต่าง ระเบียง ระแนงพื้นที่รอบนอกได้'): wall colour, roof tin/tiles + colour,
//   window trim, cross bars and shutters, door colour, porch (deck / verandah), and the yard (picket or rustic fence, lattice screens, flower beds).
//   Colours are free; each structural piece is bought once (S.shedOwn). Saved in S.shedLook. Kupt's menu opens it on the farm.
// Look Lab: SHEDROOM_LIVE=false, ?shedroom (on), ?qshed (drops Kip in the room). window.__QSHED
var SHEDFUN_LIVE=true;/* shed furniture you can use (Look Lab ?shedfun) */
var SHEDROOM_LIVE=true;/* live: Paul, 13 Dec 2026 "ขึ้นเกมได้: qshed" */
const QSHED={on:(SHEDROOM_LIVE||/[?&#](shedroom|qshed)\b/.test(location.search+location.hash))&&typeof FARM!=='undefined'&&FARM.on&&typeof DECOKIT!=='undefined',
  drop:/[?&#]qshed\b/.test(location.search+location.hash),CX:9000,CZ:0,HX:-9.8,HZ:1.1,HW:3.6,HD:2.8};
window.__QSHED=QSHED;
if(QSHED.on)(()=>{try{
  const k='qshed',CX=QSHED.CX,CZ=QSHED.CZ,FX=FARM.CX,FZ=FARM.CZ;
  const T=TRIPS[k]={x1:CX-40,x2:CX+40,z1:-40,z2:40,tour:null,name:'Quokka Shed',title:'Quokka Shed',bg:'#c8a878',note:'Kip’s room at Quokka Farm.'};
  /* HUD sub line and quest pin in the farm and the shed (Paul's screenshot, 13 Dec 2026: 'Your car waits in the car park' and
     'Ferry back to Rottnest · 88476 m'): the farm and the room get their own note, and the trip-map ferry fallback points at the way out */
  try{if(TRIPS.farm&&!TRIPS.farm.note)TRIPS.farm.note='Kip’s garden by the bay.';}catch(e){}
  try{const _qt=questTarget;questTarget=function(){try{if(document.body.classList.contains('qsEdOn'))return null;}catch(e){}const t=_qt.apply(this,arguments);try{
    if(t&&t.label==='Ferry back to Rottnest'){const z=zoneOf(player.x);
      if(z==='qshed')return{x:CX+2.4,z:CZ+RD-.5,label:QSHED.exitTo?'Back to the café':'Back to the farm'};
      if(z==='farm')return{x:FARM.CX,z:FARM.CZ+9.4,label:'Back to Rottnest'};}}catch(e){}return t;};}catch(e){console.warn('qshed questTarget',e);}
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const RW=4,RD=3,WH=2.6; const BAGX=3.0;/* the bag chest of drawers, back wall, right of the window *//* room half sizes (floor x -4..4, z -3..3) and wall height */
  let matArm=false;const ARR=[CX+2.4,CZ+1.5];/* Kip comes in by the door mat (Paul, 14 Dec 2026: 'shed ตรง cafe ไม่มีปุ่มให้กดออก') */
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:ARR,van:ARR,targets:null,tick:null,
    zone:{rects:[[CX-RW,CZ-RD,CX+RW,CZ+RD,T.bg]],labels:[[T.title,CX,CZ,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:CX-RW-1,x2:CX+RW+1,z1:CZ-RD-1,z2:CZ+RD+1},title:T.title,eb:'Kip’s little home at the farm',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[ARR];TOWN_NAME[k]=T.title;
  const DK=DECOKIT.create({gammaOut:true}),KD=DECOKIT.KINDS;
  const inv=()=>S.cafeInv||(S.cafeInv={}),invN=q=>inv()[q]||0;
  const owned=q=>{const K2=KD[q];if(!K2)return false;if(K2.pack)return !!(S.cafePacks&&S.cafePacks[K2.pack]);return !K2.shop||!!(S.cafeOwn&&S.cafeOwn[q]);};
  const deco=()=>S.shedDeco||(S.shedDeco=[]);
  /* ---------- furniture that does something (Paul, 14 Dec 2026: 'ใน shed ให้เฟอนิเจอร์มี function พื้นฐาน เช่น เตียงนอนได้ ตู้เย็นเปิดกินของกินน้ำได้ เตาเปิดได้ sofa นั่งได้') ----------
     Each placed piece of a known kind gets a tap point beside it: beds sleep (nap 2 h, or after 20:00 till 6:00 the next day; stamina full),
     seats sit (Anime sit pose, stamina comes back slowly, moving stands Kip up), the fridge opens a snack/drink menu, the range cooks
     (crops from the bag make a bigger meal), the coffee counter makes a flat white, the sink gives a glass of water.
     Fridge, range and coffee are free but limited each real day (S.shedEat {d, fridge, cook, coffee}). window.__QSHED.FUN */
  const FUN=(function(){
    const ON=(typeof SHEDFUN_LIVE!=='undefined'&&SHEDFUN_LIVE)||/[?&#]shedfun\b/.test(location.search+location.hash);
    const BED=new Set(['ttbed']),SEAT=new Set(['sofa','armchair','ttrocker','ttsettle','bean','chairp','chairm','stool','pouf','icebox','picnic','kdine','kbar','hammock','lowtab','street','bistro']);
    const kipA=()=>{try{return ANIME.list.find(a=>a.id==='kip');}catch(e){return null;}};
    let SIT=null;
    const day=()=>{const d=RDAY();if(!S.shedEat||S.shedEat.d!==d)S.shedEat={d,fridge:0,cook:0,coffee:0};return S.shedEat;};
    const gain=n=>{try{eat(n);}catch(e){S.stamina=Math.min(100,(S.stamina||0)+n);}};
    function fade(fn){const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;background:#1b1530;opacity:0;transition:opacity .45s;z-index:40;pointer-events:none';document.body.appendChild(v);
      requestAnimationFrame(()=>v.style.opacity='1');setTimeout(()=>{try{fn();}catch(e){console.warn(e);}setTimeout(()=>{v.style.opacity='0';setTimeout(()=>v.remove(),500);},250);},520);}
    /* sleeping (Paul, 14 Dec 2026: 'พอกดนอนแล้วให้ขึ้นไปนอน มีเครื่องหมาย zzz ขึ้นมา มีปุ่มให้ skip ได้'):
       Kip lies on his back on the bed (head at the headboard), Z's float up, the clock runs fast for SLEEP_SECS real seconds
       (a nap = 2 h, after 20:00 until 6:00), '⏭ Skip' jumps to the end; then he gets up beside the bed with full stamina. */
    let SLEEP=null,skipBtn=null;const SLEEP_SECS=6;
    function sleepBed(it){if(SLEEP)return;standUp();const night=S.time>=1200||S.time<300;
      const mins=night?((S.time>=1200?1440+360:360)-S.time):120;
      SLEEP={it,night,mins,left:mins,t:0,z:0};player.moving=false;
      if(!skipBtn){skipBtn=document.createElement('button');skipBtn.id='qsSkip';skipBtn.textContent='⏭ Skip';
        skipBtn.style.cssText='position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;font:700 16px/1 inherit;padding:12px 26px;border-radius:999px;border:3px solid #7a4a26;background:#fff4dc;color:#5a3418;box-shadow:0 4px 0 #7a4a26;cursor:pointer';
        skipBtn.onclick=e=>{e.stopPropagation();wake(true);};document.body.appendChild(skipBtn);}
      skipBtn.style.display='';try{ui.act.hidden=true;}catch(e){}
      toast(night?'😴 Kip snuggles into bed · good night':'😴 Kip lies down for a nap',2);}
    function addMins(m){S.time+=m;while(S.time>=1440)newDay();}
    function wake(skip){if(!SLEEP)return;const sl=SLEEP;
      const fin=()=>{if(sl.left>0)addMins(sl.left);sl.left=0;SLEEP=null;if(skipBtn)skipBtn.style.display='none';
        const a=kipA();if(a){a.C.root.rotation.x=0;a.C.root.rotation.z=0;}
        const r=sl.it.d.r||0;player.x=CX+sl.it.d.x+Math.cos(r)*1.1;player.z=CZ+sl.it.d.z-Math.sin(r)*1.1+.2;
        player.x=Math.max(CX-RW+.5,Math.min(CX+RW-.5,player.x));player.z=Math.max(CZ-RD+.5,Math.min(CZ+RD-.5,player.z));if(sl.it.d.x+Math.cos(r)*1.1>RW-.5)player.x=CX+sl.it.d.x-Math.cos(r)*1.1;
        S.stamina=STAM_MAX;S.stamWarn=0;try{applyTime();}catch(e){}save();
        toast(sl.night?'☀️ Good morning! Kip slept in his own bed · stamina 100%':'😊 What a cosy nap · stamina 100%',3);};
      if(skip)fade(fin);else fin();}
    function sleepTick(dt){const sl=SLEEP;if(zoneOf(player.x)!==k){wake(false);return;}
      sl.t+=dt;const step=Math.min(sl.left,sl.mins*dt/SLEEP_SECS);if(step>0){addMins(step);sl.left-=step;}
      const it=sl.it,r=it.d.r||0,fx=-Math.sin(r)*.5,fz=-Math.cos(r)*.5;/* feet half a metre towards the foot end */
      player.x=CX+it.d.x-fx;player.z=CZ+it.d.z-fz;player.moving=false;
      sl.z-=dt;if(sl.z<=0){sl.z=.9;try{popText(['z','Z','z z'][Math.floor(sl.t)%3],{x:CX+it.d.x-Math.sin(r)*.6,y:1.2,z:CZ+it.d.z-Math.cos(r)*.6},'sad');}catch(e){}}
      if(sl.left<=0&&sl.t>=SLEEP_SECS)wake(false);}
    /* lying pose: after the anime cast has placed Kip each frame (SEA4.pre runs just before the render) */
    (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);
      if(!SLEEP)return;try{const a=kipA();if(!a)return;const R=a.C.root,it=SLEEP.it,r=it.d.r||0;a.C.root.userData.sit=false;
        R.rotation.order='YXZ';R.rotation.set(-Math.PI/2,r,0);R.position.set(CX+it.d.x+Math.sin(r)*.55,(QSHED.LIEY!=null?QSHED.LIEY:.62),CZ+it.d.z+Math.cos(r)*.55);}catch(e){}};})();
    function sitOn(it){const w=new THREE.Vector3();it.g.getWorldPosition(w);/* the piece's own spot, a touch towards the camera */
      SIT={x:CX+it.d.x,z:CZ+it.d.z+.15,it,t:0};player.x=SIT.x;player.z=SIT.z;player.moving=false;const a=kipA();if(a)a.C.root.userData.sit=true;
      toast((it.d.k==='hammock'?'Kip swings in the hammock':'Kip sits down')+' · stamina comes back while he rests',2);}
    function standUp(){if(!SIT)return;const it=SIT.it;SIT=null;const a=kipA();if(a)a.C.root.userData.sit=false;player.z=CZ+it.d.z+.9;}
    const menu=(title,sub,list,msg)=>{const opts=list.map((o,i)=>({id:'sf'+i,name:o.n,note:o.note,lock:o.lock||null,fare:0,btn:o.btn||'Have it',ride:o.go}));openTravel(title,sub,opts,msg);
      opts.forEach((o,i)=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent=list[i].btn||'Have it';});};
    function fridge(){const D=day(),left=4-D.fridge;const L=[['🥛','Cold milk',6],['🍋','Homemade lemonade',8],['🥭','Mango yoghurt',10],['🍰','Leftover lamington',12],['🧃','Orange juice',7]];
      menu('🧊 Kip’s fridge','Free from home · '+Math.max(0,left)+' snacks left today',L.map(x=>({n:x[0]+' '+x[1],note:'+'+x[2]+' stamina',lock:left<=0?'Empty till tomorrow':null,
        go:()=>{const D2=day();if(D2.fridge>=4){toast('The fridge is empty · Mum restocks it tomorrow',2.4);return;}D2.fridge++;gain(x[2]);toast('Kip grabs '+x[1].toLowerCase()+' from the fridge',2);save();}})),
        'Open the fridge, grab something cold');}
    function cropsInBag(){return Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&CROPS[k]&&k!=='fish');}
    function cook(){const D=day(),left=3-D.cook,ks=cropsInBag(),have=ks.reduce((a,k)=>a+S.inv[k],0),fish=(S.inv&&S.inv.fish)||0;
      const L=[{n:'🍳 Eggs on toast',note:'+18 stamina',st:18},{n:'🥗 Garden stir-fry · uses 2 crops from your bag',note:'+32 stamina',st:32,need:2},{n:'🐟 Pan-fried fish · uses 1 fish',note:'+36 stamina',st:36,fish:1}];
      menu('🍳 Retro range','Cook at home · '+Math.max(0,left)+' meals left today',L.map(x=>({n:x.n,note:x.note,btn:'Cook',lock:left<=0?'Full for today':x.need&&have<x.need?'Need '+x.need+' crops':x.fish&&fish<1?'Need a fish':null,
        go:()=>{const D2=day();if(D2.cook>=3){toast('Kip has cooked enough today',2);return;}if(x.need){let n=x.need;for(const k of cropsInBag()){while(n>0&&S.inv[k]>0){S.inv[k]--;n--;}}if(n>0)return;}
          if(x.fish){if(!(S.inv.fish>0))return;S.inv.fish--;}D2.cook++;fade(()=>{S.time+=20;gain(x.st);toast('Sizzle! Kip cooked '+x.n.replace(/^\S+ /,'').replace(/ ·.*/,'').toLowerCase(),2.6);save();});}})),
        'Switch on the hot plate');}
    function coffee(){const D=day();if(D.coffee>=3){toast('Three coffees is plenty for one day',2);return;}D.coffee++;gain(10);toast('☕ Kip makes himself a flat white · '+(3-D.coffee)+' left today',2.2);save();}
    function water(){gain(3);toast('💧 A glass of cold water',1.6);save();}
    const ACT={kfridge:['🧊 Open the fridge',fridge],kstove:['🍳 Cook on the range',cook],kcoffee:['☕ Make a flat white',coffee],ksink:['💧 Drink some water',water]};
    function targets(TT){if(!ON||ED.on)return;if(SLEEP)return;if(SIT){TT.push({x:player.x,z:player.z,r:9,label:'🚶 Stand up',act:standUp});return;}
      for(const it of items){const k=it.d.k,x=CX+it.d.x,z=CZ+it.d.z;
        if(BED.has(k))TT.push({x,z,r:1.9,label:'🛏️ '+((S.time>=1200||S.time<300)?'Sleep till morning':'Take a nap')+' · '+(DECOKIT.KINDS[k]?DECOKIT.KINDS[k].n:'bed'),act:()=>sleepBed(it)});
        else if(SEAT.has(k))TT.push({x,z,r:1.5,label:'🛋️ Sit on the '+(DECOKIT.KINDS[k]?DECOKIT.KINDS[k].n.toLowerCase():'seat'),act:()=>sitOn(it)});
        else if(ACT[k])TT.push({x,z,r:1.5,label:ACT[k][0],act:ACT[k][1]});}}
    function tick(dt){if(SLEEP){sleepTick(dt);return;}if(!SIT)return;if(zoneOf(player.x)!==k||ED.on){standUp();return;}
      let mv=false;try{mv=['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].some(q=>keys.has(q))||(joyId!==null&&Math.hypot(joyV.x,joyV.y)>.3);}catch(e){}
      if(mv){standUp();return;}player.x=SIT.x;player.z=SIT.z;const a=kipA();if(a)a.C.root.userData.sit=true;try{const e=player.mesh.__toon;if(e)e.yaw=e.yawT=(SIT.it.d.r||0)+(QSHED.SITYAW||0);}catch(e){}
      SIT.t+=dt;if(SIT.t>2){SIT.t=0;if((S.stamina==null?100:S.stamina)<STAM_MAX){S.stamina=Math.min(STAM_MAX,(S.stamina||0)+2);}}}
    return{ON,targets,tick,sleepBed,wake,get sleeping(){return SLEEP;},sitOn,standUp,fridge,cook,coffee,water,get sit(){return SIT;},BED,SEAT,ACT};
  })();
  QSHED.FUN=FUN;

  /* ---------- the room ---------- */
  const R=new THREE.Group();R.position.set(CX,0,CZ);G.add(R);const PL=new THREE.Group();R.add(PL);/* PL: placed pieces */
  const WALLS={};
  TRIP_BUILD[k]=function(G,K){
    const L=c=>new THREE.MeshLambertMaterial({color:c});const bx=(w,h,d,c,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?L(c):c);m.position.set(x,y,z);m.receiveShadow=true;(par||R).add(m);return m;};
    const tex=(draw,rep)=>{const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t;};
    /* the yard outside and the floor of timber boards */
    /* Paul's painting of the sunny coastal meadow (13 Dec 2026: 'เอาภาพนี้ใส่ background ข้างใต้ shed') fills the view behind the room:
       a camera-facing backdrop far behind it, sized to cover the screen every frame (no fog, drawn first) */
    {const tx=new THREE.TextureLoader().load('art/scenes/quokka-shed-path.webp');/* Paul, 13 Dec 2026: new backdrop (sandy paths, fences, bay) */tx.encoding=renderer.outputEncoding===THREE.sRGBEncoding?THREE.sRGBEncoding:THREE.LinearEncoding;
      const bd=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tx,depthWrite:false,depthTest:false,fog:false}));bd.renderOrder=-5;bd.frustumCulled=false;bd.visible=false;scene.add(bd);QSHED.backdrop=bd;}
    const fl=tex(x=>{for(let i=0;i<8;i++){x.fillStyle=['#b88a58','#a87a4a','#c4955f','#b0804e'][i%4];x.fillRect(0,i*16,128,16);x.fillStyle='rgba(60,30,10,.35)';x.fillRect(0,i*16+15,128,1);x.fillRect((i*37)%128,i*16,1,16);}},[3,2.4]);
    bx(RW*2,.1,RD*2,new THREE.MeshLambertMaterial({map:fl}),0,-.05,0);
    /* walls: timber wainscot under cream plaster; each wall hides when the camera is outside it (a cutaway room) */
    const plaster=L('#f2e6cc'),wain=L('#b07a4a'),trim=L('#8a5a36');plaster.emissive=new THREE.Color('#5a5040');wain.emissive=new THREE.Color('#3a2414');trim.emissive=new THREE.Color('#2a180c');/* walls facing away from the sun stay warm, not black */
    const wall=(id,w,x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;R.add(g);bx(w,WH-.9,.14,plaster,0,.9+(WH-.9)/2,0,g);bx(w,.9,.16,wain,0,.45,0,g);bx(w,.06,.2,trim,0,.92,0,g);bx(w,.1,.2,trim,0,.05,0,g);bx(w,.08,.2,trim,0,WH,0,g);WALLS[id]=g;return g;};
    wall('back',RW*2+.3,0,-RD,0);wall('left',RD*2,-RW,0,Math.PI/2);wall('right',RD*2,RW,0,-Math.PI/2);wall('front',RW*2+.3,0,RD,Math.PI);
    /* windows with sky glass, frames and curtains (back wall x 1.6, left wall z -.6) */
    const win=(g,x,w)=>{bx(w,1.0,.04,L('#bfe2f4'),x,1.65,.09,g);[-1,1].forEach(s=>{bx(.08,1.12,.08,trim,x+s*w/2,1.65,.1,g);bx(.28,1.2,.05,L('#c8604a'),x+s*(w/2+.12),1.68,.14,g);});bx(w+.16,.08,.1,trim,x,2.21,.1,g);bx(w+.3,.08,.22,trim,x,1.1,.14,g);bx(.06,1,.06,trim,x,1.65,.1,g);
      for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.14,10),L('#c8603a'));p.position.set(x-.3+i*.3,1.21,.16);g.add(p);const m=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),L(['#4f8f40','#e8504a','#6aa84a'][i]));m.position.set(x-.3+i*.3,1.33,.16);g.add(m);}};
    win(WALLS.back,1.6,1.4);win(WALLS.left,.6,1.2);
    /* the door in the front wall (way out), a picture of the farm, a wall clock, a warm lamp over the room */
    bx(1.0,2.0,.06,L('#5a8a7a'),2.4,1.0,.1,WALLS.front);bx(1.16,.1,.1,trim,2.4,2.04,.1,WALLS.front);
    {const c=document.createElement('canvas');c.width=96;c.height=64;const x=c.getContext('2d');x.fillStyle='#9fd4f0';x.fillRect(0,0,96,30);x.fillStyle='#2fa8c8';x.fillRect(0,26,96,12);x.fillStyle='#e2c48e';x.fillRect(0,36,96,28);
      for(let i=0;i<6;i++){x.fillStyle='#8a5a36';x.fillRect(8+(i%3)*28,42+((i/3)|0)*10,22,7);x.fillStyle='#5f9a45';x.fillRect(10+(i%3)*28,40+((i/3)|0)*10,18,3);}x.fillStyle='#fff';x.fillRect(80,8,4,16);x.fillStyle='#c8344a';x.fillRect(79,6,6,3);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));p.position.set(-1.6,1.75,.1);WALLS.back.add(p);bx(1.0,.7,.03,trim,-1.6,1.75,.08,WALLS.back);}
    {const c=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.05,20),L('#f8f2e2'));c.rotation.x=Math.PI/2;c.position.set(-.2,2.0,.12);WALLS.back.add(c);bx(.03,.16,.02,'#2a2a2a',-.2,2.05,.15,WALLS.back);bx(.12,.03,.02,'#2a2a2a',-.16,2.0,.15,WALLS.back);}
    try{const pl=new THREE.PointLight(0xffd9a0,.55,12,1.5);pl.position.set(0,2.4,0);R.add(pl);}catch(e){}
    /* chest of drawers = Kip's bag (Paul, 14 Dec 2026: 'bag ของเดิม เปิดได้ที่ตู้ลิ้นชักใน shed'): built into every room, never moved, removed or sold */
    {const dg=new THREE.Group();dg.position.set(BAGX,0,-RD+.4);const wood=L('#b9835a'),dark=L('#8a5a36'),front=L('#c9955f'),knob=L('#f2d58a');
      bx(1.3,.9,.5,wood,0,.45,0,dg);bx(1.4,.06,.56,dark,0,.93,0,dg);bx(1.3,.06,.5,dark,0,.03,0,dg);
      [.18,.45,.72].forEach(y=>{bx(1.14,.22,.03,front,0,y,.26,dg);bx(.12,.04,.04,knob,0,y,.29,dg);});
      bx(.4,.28,.04,L('#f4ead2'),-.4,1.1,-.1,dg);bx(.2,.18,.2,L('#c8603a'),.4,1.05,.0,dg);
      dg.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});R.add(dg);}
    R.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});
    K.walk=(x,z)=>{const lx=x-CX,lz=z-CZ;if(lx<-RW+.3||lx>RW-.3||lz<-RD+.35||lz>RD-.25)return false;if(lx>BAGX-.8&&lx<BAGX+.8&&lz<-RD+1.0)return false;for(const it of items)if(it.col&&lx>it.col[0]&&lx<it.col[2]&&lz>it.col[1]&&lz<it.col[3])return false;return true;};
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      TT.push({x:CX+2.4,z:CZ+RD-.5,r:1.2,label:QSHED.exitTo?'🚪 Back to the café':'🚪 Back to the farm',act:leave});
      TT.push({x:CX+0,z:CZ+.4,r:3.2,label:'🎨 Decorate the Quokka Shed',act:openEd});
      TT.push({x:CX+BAGX,z:CZ-RD+1.5,r:1.3,label:'🎒 Open your bag · chest of drawers',act:()=>{try{openBag();}catch(e){}}});
      try{FUN.targets(TT);}catch(e){console.warn('shed fun',e);}};
    /* EXIT door mat at the door spot, at the front edge of the room: walking onto its front half (or tapping the door button) leaves.
       Armed once Kip has stepped 1.4 away from it after arriving, so coming in never sends him straight back out. */
    {const c=document.createElement('canvas');c.width=192;c.height=96;const x=c.getContext('2d');x.fillStyle='#7a4a2a';x.fillRect(0,0,192,96);x.fillStyle='#c98a4a';x.fillRect(6,6,180,84);
      x.fillStyle='#fff4dc';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('EXIT',96,36);x.beginPath();x.moveTo(78,58);x.lineTo(114,58);x.lineTo(96,84);x.closePath();x.fill();
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.rotation.x=-Math.PI/2;m.scale.x=-1;/* the scene is mirrored */m.position.set(2.4,.025,RD-.45);m.renderOrder=2;R.add(m);QSHED.mat=m;}
    K.tick=dt=>{try{FUN.tick(dt);}catch(e){}
      try{if(transit||overlay||(ED&&ED.on))return;const lx=player.x-CX-2.4,lz=player.z-CZ-(RD-.45);
        if(Math.hypot(lx,lz)>1.4)matArm=true;else if(matArm&&Math.abs(lx)<.75&&lz>-.05){matArm=false;leave();}}catch(e){}};
    rebuild();console.log('QSHED room built');};
  /* ---------- placed pieces ---------- */
  const items=[];
  function addItem(d){const K2=KD[d.k];if(!K2)return null;const g=DK.build(d.k,d.c||K2.def);if(!g)return null;g.position.set(d.x,0,d.z);g.rotation.y=d.r||0;g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});PL.add(g);
    const it={d,g,col:null};if(K2.col){const c=Math.cos(d.r||0),s=Math.sin(d.r||0),hw=Math.abs(c)*K2.col[0]/2+Math.abs(s)*K2.col[1]/2,hd=Math.abs(s)*K2.col[0]/2+Math.abs(c)*K2.col[1]/2;it.col=[d.x-hw,d.z-hd,d.x+hw,d.z+hd];}items.push(it);return it;}
  function rebuild(){while(PL.children.length)PL.remove(PL.children[0]);items.length=0;deco().forEach(addItem);}
  QSHED.rebuild=rebuild;
  {const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{if(T.built)rebuild();}catch(e){}return r;};}
  /* ---------- in and out ---------- */
  function enter(){if(transit||VISIT)return;try{matArm=false;}catch(e){}try{tripEnsure(k);}catch(e){}transit=true;fadeTarget=.95;
    setTimeout(()=>{player.bike=false;player.carry=null;player.x=ARR[0];player.z=ARR[1];try{player.mesh.position.set(player.x,0,player.z);}catch(e){}QSHED.ct=null;try{QSHED.prevYaw=yawT;yawT=yaw=0;}catch(e){}updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;
      S.seenZ=S.seenZ||{};S.seenZ[k]=1;toast('🏠 Quokka Shed',2);if(!S.shedIntro){S.shedIntro=1;save();say([{who:'Kip',text:'My own little room at the farm! Kupt says I can make it cosy with things from the Deco Shop.'}]);}},700);}
  function leave(){if(transit||VISIT)return;closeEd();transit=true;fadeTarget=.95;
    setTimeout(()=>{const X=QSHED.exitTo;QSHED.exitTo=null;if(X&&X.go){try{X.go();}catch(e){}}else{player.x=FX+QSHED.HX-.1;player.z=FZ+QSHED.HZ+QSHED.HD/2+1.3;}try{player.mesh.position.set(player.x,0,player.z);}catch(e){}try{if(QSHED.prevYaw!=null){yawT=yaw=QSHED.prevYaw;QSHED.prevYaw=null;}}catch(e){}FARM.ct=null;updateCamera(0,true);fadeTarget=0;transit=false;},700);}
  QSHED.enter=enter;QSHED.leave=leave;
  /* ---------- the room camera: a 3/4 view into the cutaway room, turned by ⟲ ⟳ like the farm ---------- */
  const CAMR={off:new THREE.Vector3(0,10.6,12.2),look:new THREE.Vector3(0,.6,-.6)};QSHED.CAM=CAMR;const ct=new THREE.Vector3();
  const _uc=updateCamera;updateCamera=function(dt,snap){_uc.apply(this,arguments);let z;try{z=zoneOf(player.x);}catch(e){return;}if(QSHED.backdrop)QSHED.backdrop.visible=false;if(z!==k||overlay==='title'||overlay==='slots')return;
    const zz=Math.max(.75,Math.min(1.5,typeof zm!=='undefined'?zm:1))*(ED.on?1.12:1);ct.set(CX+(player.x-CX)*.25,0,CZ+(player.z-CZ)*.25);if(!QSHED.ct||snap)QSHED.ct=ct.clone();else QSHED.ct.lerp(ct,1-Math.exp(-(dt||.016)*4));
    const a=typeof yaw!=='undefined'?yaw:0,ca=Math.cos(a),sa=Math.sin(a),Rr=(x,z)=>[x*ca+z*sa,-x*sa+z*ca];const [ox,oz]=Rr(CAMR.off.x*zz,CAMR.off.z*zz),[lx,lz]=Rr(CAMR.look.x,CAMR.look.z);
    camera.position.set(QSHED.ct.x+ox,CAMR.off.y*zz,QSHED.ct.z+oz);camera.lookAt(QSHED.ct.x+lx,CAMR.look.y,QSHED.ct.z+lz);
    try{gulls.forEach(g=>{g.m.position.y=-50;});}catch(e){}
    if(QSHED.backdrop){const bd=QSHED.backdrop,D=60,hh=2*D*Math.tan(camera.fov*Math.PI/360),ww=hh*camera.aspect,ia=1600/900,sc=ww/hh>ia?[ww,ww/ia]:[hh*ia,hh];
      bd.visible=true;bd.position.copy(camera.position);bd.quaternion.copy(camera.quaternion);bd.translateZ(-D);bd.scale.set(sc[0]*1.04,sc[1]*1.04,1);try{if(camera.far<D+5){camera.far=D+20;camera.updateProjectionMatrix();}}catch(e){}}/* the sky gulls that circle Kip stay outside */
    /* cutaway: a wall hides while the camera is outside it */
    const px=camera.position.x-CX,pz=camera.position.z-CZ;if(WALLS.back){WALLS.back.visible=pz>-RD;WALLS.front.visible=pz<RD;WALLS.left.visible=px>-RW;WALLS.right.visible=px<RW;}};
  /* ---------- the decorator ---------- */
  const ED={on:false,draft:null,sel:null,tab:'all'};QSHED.ED=ED;
  const css=document.createElement('style');css.textContent=`
#qsBar{position:fixed;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom,0px));width:min(760px,calc(100vw - 16px));z-index:70;background:#fbf4e4;border:3px solid #8a5a36;border-radius:16px;box-shadow:0 5px 0 #5e3c22;font:600 13px system-ui,sans-serif;color:#3a2a1a}
#qsBar .hd{display:flex;gap:6px;align-items:center;padding:7px 9px;background:#8a5a36;color:#fbf4e4;border-radius:12px 12px 0 0;flex-wrap:wrap}#qsBar .hd b{font-size:14px}#qsBar .sp{flex:1}
#qsBar button{border:0;border-radius:12px;padding:6px 10px;background:#e8d8b8;color:#5e3c22;font:700 12px system-ui;cursor:pointer}#qsBar button.on{background:#3aa860;color:#fff}#qsBar button:disabled{opacity:.45}
#qsBar .row{display:flex;gap:6px;overflow-x:auto;padding:8px}#qsBar .it{flex:0 0 92px;background:#fff;border:2px solid #e8d8b8;border-radius:10px;padding:5px;text-align:center;cursor:pointer;font-size:11px;line-height:1.25}
#qsBar .it b{display:block;font-size:22px}#qsBar .it small{display:block;color:#8a6a4a}#qsBar .it.lock{opacity:.55;cursor:default}#qsBar .it.on{border-color:#3aa860;background:#eefaf0}
#qsBar .act{display:flex;gap:6px;padding:0 8px 8px;flex-wrap:wrap;align-items:center}#qsBar .act .msg{flex:1;min-width:140px;color:#6a5a4a;font-weight:500}#qsBar .coin{background:#fff3d0;color:#7a5a20;border-radius:10px;padding:3px 8px}
#kuptOv{position:fixed;inset:0;z-index:72;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,14,8,.25)}#kuptOv .c{width:min(460px,calc(100vw - 20px));margin-bottom:max(18px,env(safe-area-inset-bottom,0px));background:#fbf4e4;border:3px solid #8a5a36;border-radius:16px;box-shadow:0 5px 0 #5e3c22;font:600 14px system-ui,sans-serif;color:#3a2a1a;overflow:hidden}
#kuptOv .t{background:#5f8a4a;color:#fbf4e4;padding:9px 12px;font-size:15px}#kuptOv .t small{display:block;font-weight:500;opacity:.9;font-size:12px}#kuptOv .b{padding:10px 12px;display:grid;gap:8px}
#kuptOv button{border:0;border-radius:12px;padding:10px;background:#e8d8b8;color:#3a2a1a;font:700 14px system-ui;cursor:pointer;text-align:left}#kuptOv button.g{background:#3aa860;color:#fff}`;document.head.appendChild(css);
  const bar=document.createElement('div');bar.id='qsBar';bar.hidden=true;document.body.appendChild(bar);
  const TABS={all:'All',home:'🏠 Shed furniture',cafe:'☕ Café pieces',tt:'🪵 Timber Town',stored:'📦 Stored'};
  function list(){return Object.keys(KD).filter(q=>{const K2=KD[q];if(K2.cat==='paths')return true;const tt=!!K2.tt;
    if(ED.tab==='stored')return invN(q)>0;if(ED.tab==='tt')return tt;if(ED.tab==='home')return K2.room&&!tt;if(ED.tab==='cafe')return !K2.room;
    return tt||owned(q)||invN(q)>0;}).filter(q=>ED.tab==='tt'||KD[q].tt||owned(q)||invN(q)>0).sort((a,b)=>(KD[b].room?1:0)-(KD[a].room?1:0)||(invN(b)>0)-(invN(a)>0));}
  function render(){const D=ED.draft;let h='<div class="hd"><b>🏠 Decorate the Quokka Shed</b><span class="sp"></span><span class="coin">🪙 '+Math.floor(S.coins).toLocaleString('en-AU')+'</span><button data-a="shop">🛒 Deco Shop</button><button data-a="done">✓ Done</button></div>';
    h+='<div class="act" style="padding-top:8px">'+Object.keys(TABS).map(t=>'<button data-t="'+t+'" class="'+(ED.tab===t?'on':'')+'">'+TABS[t]+'</button>').join('')+'</div><div class="row">';
    const L=list();if(!L.length)h+='<div style="opacity:.75;padding:8px">'+(ED.tab==='stored'?'Storage is empty. Pieces you buy in the Deco Shop or put away land here.':'Nothing here yet: the 🛒 Deco Shop sells Quokka Shed furniture.')+'</div>';
    L.forEach(q=>{const K2=KD[q],n=invN(q),lock=K2.tt&&!owned(q)&&!n;h+='<div class="it'+(lock?' lock':'')+(D&&D.d.k===q?' on':'')+'" data-k="'+(lock?'':q)+'"><b>'+K2.ic+'</b>'+K2.n+'<small>'+(lock?'Made in Timber Town · soon':n?'📦 '+n+' stored':K2.p+' coins')+'</small></div>';});
    h+='</div><div class="act">';
    if(D)h+='<span class="msg">'+(D.ok?'Drag it, or tap the floor to move it.':'Not here: inside the room, clear of other furniture.')+'</span><button data-a="rot">⟳ Turn</button><button data-a="col">🎨 Colour</button>'+(D.orig?'<button data-a="away">📦 Put away</button>':'')+'<button data-a="cancel">✕</button><button data-a="ok" class="on"'+(D.ok?'':' disabled')+'>'+(D.orig?'✓ Done':(invN(D.d.k)?'✓ Place (from storage)':'✓ Place · 🪙 '+KD[D.d.k].p))+'</button>';
    else h+='<span class="msg">Pick a piece, or press and hold a piece in the room and drag it.</span>';
    bar.innerHTML=h+'</div>';}
  const SW=['#f8f6ef','#efe2c8','#24305a','#7fb8e0','#9fe0d6','#f0b7b0','#e8704a','#f2c230','#b07a4a','#3a3e48','#7a9a6a','#c8604a'];
  let dg=null;const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,36),new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;ring.renderOrder=5;R.add(ring);
  function boxOf(d){const K2=KD[d.k];if(!K2.col)return null;const c=Math.cos(d.r||0),s=Math.sin(d.r||0),hw=Math.abs(c)*K2.col[0]/2+Math.abs(s)*K2.col[1]/2,hd=Math.abs(s)*K2.col[0]/2+Math.abs(c)*K2.col[1]/2;return [d.x-hw,d.z-hd,d.x+hw,d.z+hd];}
  function okAt(d,skip){const b=boxOf(d)||[d.x-.2,d.z-.2,d.x+.2,d.z+.2];if(b[0]<-RW+.15||b[2]>RW-.15||b[1]<-RD+.15||b[3]>RD-.15)return false;if(Math.abs(d.x-2.4)<.9&&d.z>RD-1.3)return false;if(Math.abs(d.x-BAGX)<1.2&&d.z<-RD+1.5)return false;/* keep the bag chest clear *//* keep the door clear */
    if(!boxOf(d))return true;for(const it of items){if(it===skip||!it.col)continue;if(b[0]<it.col[2]&&b[2]>it.col[0]&&b[1]<it.col[3]&&b[3]>it.col[1])return false;}return true;}
  function drawDraft(){const D=ED.draft;if(dg){R.remove(dg);dg=null;}ring.visible=false;if(!D)return;dg=DK.build(D.d.k,D.d.c||KD[D.d.k].def);dg.position.set(D.d.x,.02,D.d.z);dg.rotation.y=D.d.r||0;dg.traverse(o=>{o.__pxSkip=1;});R.add(dg);
    D.ok=okAt(D.d,D.orig);ring.visible=true;ring.position.set(D.d.x,.03,D.d.z);ring.material.color.set(D.ok?'#ffd34d':'#e8443a');ring.scale.setScalar((KD[D.d.k].ring||1.1));}
  function pick(q){if(!q)return;const K2=KD[q];if(!owned(q)&&!invN(q)){toast('Buy it in the 🛒 Deco Shop first',2);return;}cancel(true);ED.draft={d:{k:q,x:0,z:.2,r:0,c:K2.def},orig:null};let tries=0;while(!okAt(ED.draft.d)&&tries<40){ED.draft.d.x=((tries%7)-3)*1.0;ED.draft.d.z=(((tries/7)|0)-2)*1.0;tries++;}drawDraft();render();}
  function cancel(quiet){const D=ED.draft;if(D&&D.orig){D.orig.g.visible=true;}ED.draft=null;drawDraft();if(!quiet)render();}
  function commit(){const D=ED.draft;if(!D||!D.ok)return;const q=D.d.k;
    if(D.orig){const i=deco().indexOf(D.orig.d);if(i>=0)deco()[i]=D.d;}
    else{if(invN(q)>0)inv()[q]--;else{const p=KD[q].p||0;if(S.coins<p){toast('Not enough coins',1.6);return;}S.coins-=p;}deco().push(D.d);}
    ED.draft=null;drawDraft();rebuild();try{save();updateHud();}catch(e){}render();}
  function putAway(){const D=ED.draft;if(!D||!D.orig)return;const i=deco().indexOf(D.orig.d);if(i>=0)deco().splice(i,1);inv()[D.d.k]=invN(D.d.k)+1;ED.draft=null;drawDraft();rebuild();try{save();}catch(e){}toast('📦 Put away into storage',1.4);render();}
  bar.addEventListener('pointerdown',e=>e.stopPropagation());
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-t],[data-k]');if(!b)return;const D=ED.draft;
    if(b.dataset.t){ED.tab=b.dataset.t;render();return;}if(b.dataset.k!==undefined){pick(b.dataset.k);return;}
    const a=b.dataset.a;if(a==='done'){closeEd();return;}if(a==='shop'){closeEd();try{if(window.__CAFEB&&__CAFEB.shopAlone)__CAFEB.shopAlone();}catch(_){}return;}
    if(!D)return;if(a==='rot'){D.d.r=((D.d.r||0)+Math.PI/4)%(Math.PI*2);drawDraft();render();}if(a==='col'){const i=SW.indexOf(D.d.c);D.d.c=SW[(i+1)%SW.length];drawDraft();}
    if(a==='cancel')cancel();if(a==='ok')commit();if(a==='away')putAway();});
  /* tap the floor: move the draft there, or pick up the piece under the tap */
  const rc=new THREE.Raycaster(),mv=new THREE.Vector2(),floor=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
  /* press and hold a piece to drag it (Paul, 13 Dec 2026: 'คลิ๊กค้างแล้วย้าย item ได้'); a quick tap picks it up as before; a new piece from the row
     follows the finger too. Letting go of a dragged room piece drops it there when the spot is free. */
  const setMv=e=>{const r=renderer.domElement.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(mv,camera);};
  const snapQ=v=>Math.round(v*4)/4;
  function floorTo(e){setMv(e);if(rc.ray.intersectPlane(floor,hitP)&&ED.draft){ED.draft.d.x=snapQ(hitP.x-CX);ED.draft.d.z=snapQ(hitP.z-CZ);drawDraft();}}
  function pieceAt(e){setMv(e);const hits=rc.intersectObjects(PL.children,true);if(!hits.length)return null;let o=hits[0].object;while(o.parent&&o.parent!==PL)o=o.parent;return items.find(x=>x.g===o)||null;}
  function grab(it){it.g.visible=false;ED.draft={d:Object.assign({},it.d),orig:it};drawDraft();render();}
  {const st=document.createElement('style');st.textContent='body.qsEdOn #h2quest,body.qsEdOn #h2track{display:none!important}';document.head.appendChild(st);}/* Paul, 13 Dec 2026: no quest card while decorating the shed */
  const DRG={on:false,hold:null,x:0,y:0,it:null,moved:false};
  renderer.domElement.addEventListener('pointerdown',e=>{if(!ED.on)return;try{DRG.x=e.clientX;DRG.y=e.clientY;DRG.moved=false;DRG.it=null;
    if(ED.draft){DRG.on=true;return;}const it=pieceAt(e);if(!it)return;DRG.it=it;clearTimeout(DRG.hold);DRG.hold=setTimeout(()=>{if(DRG.it&&!ED.draft){grab(DRG.it);DRG.on=true;DRG.held=true;floorTo(e);render();}},220);}catch(er){console.warn(er);}});
  renderer.domElement.addEventListener('pointermove',e=>{if(!ED.on)return;if(Math.hypot(e.clientX-DRG.x,e.clientY-DRG.y)>6)DRG.moved=true;
    if(!DRG.on&&DRG.it&&DRG.moved&&!ED.draft){clearTimeout(DRG.hold);grab(DRG.it);DRG.on=true;DRG.held=true;}
    if(DRG.on){try{floorTo(e);}catch(er){}}});
  renderer.domElement.addEventListener('pointerup',e=>{if(!ED.on)return;clearTimeout(DRG.hold);try{
    if(DRG.on){DRG.on=false;floorTo(e);const D=ED.draft;if(DRG.held&&D&&D.orig&&D.ok){commit();}else render();DRG.held=false;DRG.it=null;return;}
    if(DRG.it&&!ED.draft){grab(DRG.it);}DRG.it=null;}catch(er){console.warn(er);}});
  function openEd(){if(!running||VISIT)return;if(zoneOf(player.x)!==k){enter();setTimeout(()=>{try{openEd();}catch(e){}},1600);return;}if(overlay&&overlay!=='qshb')return;
    ED.on=true;overlay='qshb';document.body.classList.add('qsEdOn');try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}bar.hidden=false;render();}
  function closeEd(){if(!ED.on)return;cancel(true);ED.on=false;document.body.classList.remove('qsEdOn');bar.hidden=true;if(overlay==='qshb')overlay=null;try{ui.hud.hidden=false;ui.act.hidden=false;updateActButton();}catch(e){}}/* the action (Space) button comes back */
  QSHED.openEd=openEd;QSHED.closeEd=closeEd;QSHED.pick=pick;QSHED.commit=commit;QSHED.items=items;
  /* ---------- on the farm: the Quokka Shed building and Kupt the Botanist ---------- */
  let kupt=null,shedG=null,yardG=null,signM=null;const KP=[QSHED.HX+2.6,QSHED.HZ+2.2];
  const LOOK0={wall:'#e9dcc0',roof:'#7a9aa8',roofType:'tin',trim:'#f2ead8',win:'plain',shutters:null,door:'#5a8a7a',porch:null,fence:null,lattice:false,flowers:false};
  const look=()=>Object.assign({},LOOK0,S.shedLook||{});QSHED.look=look;
  function buildShed(){const E=QSHED.E,FG=QSHED.FG;if(!E||!FG)return;const L2=look();if(shedG)FG.remove(shedG);if(yardG)FG.remove(yardG);
    shedG=E.prop('shed',{w:QSHED.HW,d:QSHED.HD,h:2.2,door:1.2,home:true,shelf:false,col:L2.wall,roof:L2.roof,roofType:L2.roofType,trim:L2.trim,win:L2.win,shutters:L2.shutters,doorCol:L2.door,porch:L2.porch,seed:41});
    shedG.position.set(FX+QSHED.HX,0,FZ+QSHED.HZ);FG.add(shedG);
    {const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=L2.door;x.fillRect(0,0,256,64);x.fillStyle='#fff3d6';x.font='bold 28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('QUOKKA SHED',128,34);
      signM=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));signM.position.set(-.1,2.38,QSHED.HD/2+.12);shedG.add(signM);}
    yardG=new THREE.Group();yardG.position.copy(shedG.position);FG.add(yardG);const hw=QSHED.HW/2+.3,z0=QSHED.HD/2+.3,z1=QSHED.HD/2+2.7;
    if(L2.fence){const st=L2.fence==='picket'?'picket':'rustic';[[[-hw,z0],[-hw,z1],[-.95,z1]],[[.75,z1],[hw,z1],[hw,z0]]].forEach((ln,i)=>{const f=E.prop('fence',{lines:ln,style:st,col:st==='picket'?L2.trim:undefined,seed:50+i});yardG.add(f);});}
    if(L2.lattice)[-1,1].forEach(sd=>{const t=E.prop('trellis',{w:1.2,h:1.7,col:L2.trim,seed:60});t.position.set(sd*(hw+.05),0,QSHED.HD/2-.3);t.rotation.y=Math.PI/2;yardG.add(t);});
    if(L2.flowers){yardG.add(E.prop('flowers',{lines:[[-hw+.35,z1-.4],[-1.2,z1-.4]],seed:70}));yardG.add(E.prop('flowers',{lines:[[1.0,z1-.4],[hw-.35,z1-.4]],seed:71}));}
    [shedG,yardG].forEach(g=>g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;}));}
  QSHED.buildShed=buildShed;
  function onFarm(){const FT=TRIPS.farm;if(!FT||!FT.built||shedG)return !!shedG;const E=FARM.E||(typeof GARDEN_ENGINE!=='undefined'?GARDEN_ENGINE.create({gammaOut:true,detail:!!FARM.farm2}):null);if(!E)return false;
    QSHED.E=E;QSHED.FG=FT.G;buildShed();
    /* a sign over the door */if(0){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#5a8a7a';x.fillRect(0,0,256,64);x.fillStyle='#fff3d6';x.font='bold 28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('QUOKKA SHED',128,34);
      const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(-.1,2.38,QSHED.HD/2+.12);shedG.add(sg);}
    const K0=FT.K,w0=K0.walk;K0.walk=(x,z)=>{const lx=x-FX-QSHED.HX,lz=z-FZ-QSHED.HZ;if(Math.abs(lx)<QSHED.HW/2+.3&&Math.abs(lz)<QSHED.HD/2+.3)return false;if(Math.hypot(x-FX-KP[0],z-FZ-KP[1])<.5)return false;return w0(x,z);};
    const t0=K0.targets;K0.targets=TT=>{if(t0)t0(TT);TT.push({x:FX+QSHED.HX-.1,z:FZ+QSHED.HZ+QSHED.HD/2+.9,r:1.3,label:'🏠 Enter Quokka Shed',act:()=>{QSHED.exitTo=null;enter();}});
      TT.push({x:FX+KP[0],z:FZ+KP[1]+.9,r:1.4,label:'🌱 Talk to Kupt the Botanist',act:talk});};
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.bob));sp.name='Kupt';sp.role='Kupt the Botanist';sp.cloth=Object.assign({},sp.cloth,{shirt:'#6a8a4a',pat:'plain',trim:'#f2e6c8',apron:'#c8a870',pants:'#5a4a3a',shorts:false,long:true});
      sp.hat={k:'sun',c:'#e8d090',b:'#5f8a4a'};sp.face=Object.assign({},sp.face,{glasses:'#5a3a1a'});sp.acc=Object.assign({},sp.acc,{scarf:'#7fb85a'});sp.prop='cup';
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar(1.45*.95/(sp.h||1.6));C.root.position.set(FX+KP[0],0,FZ+KP[1]);C.root.rotation.y=.35;FT.G.add(C.root);kupt=C;}catch(e){console.warn('kupt',e);}
    console.log('QSHED: shed + Kupt on the farm');return true;}
  (function wait(){try{if(onFarm())return;}catch(e){console.warn('qshed farm',e);}setTimeout(wait,900);})();
  let lt=performance.now();setInterval(()=>{try{if(kupt){const nw=performance.now();kupt.update(Math.min(.2,(nw-lt)/1000),0);lt=nw;
    const dx=player.x-kupt.root.position.x,dz=player.z-kupt.root.position.z;if(Math.hypot(dx,dz)<5)kupt.root.rotation.y+=(Math.atan2(dx,dz)-kupt.root.rotation.y)*.15;}}catch(e){}},100);
  /* ---------- Kupt: growing tips and the decorate window ---------- */
  const TIPS=[
    'Water every bed once a day. A dry bed does not grow that day; rain waters the whole farm for you.',
    'When a crop sparkles it is ready. Pick it before you plant the next one, the bed only holds one crop.',
    'Fruit trees (nectarine, lemon, avocado, olive, fig, apple) take 2 to 4 days, but every harvest gives you more.',
    'Strawberries, cherry tomatoes, basil and bok choy are ready in a day. Good for a quick coin or a café dish.',
    'The sprinkler in the Wish list waters every bed each morning. Worth it once your farm gets big.',
    'Café staff help in the garden after closing time, so hire them before you plant a lot.',
    'Each crop has a little label stake in its bed. The colour on the label is the colour of the ripe crop.'];
  function bestCrop(){let b=null;Object.keys(CROPS).forEach(q=>{const C=CROPS[q];if(C.noPlant||!C.days)return;if(C.lock&&!(S.unlock&&S.unlock[C.lock]))return;const v=C.yield*C.sell/C.days;if(!b||v>b.v)b={q,v,C};});return b;}
  function farmNow(){let rdy=0,dry=0,emp=0;(S.plots||[]).forEach((p,i)=>{if(!PLOTS[i]||PLOTS[i].x>1e4)return;if(!p){emp++;return;}const C=CROPS[p.k];if(p.g>=C.days)rdy++;else if(!p.w)dry++;});return {rdy,dry,emp};}
  const ov=document.createElement('div');ov.id='kuptOv';ov.hidden=true;document.body.appendChild(ov);
  function talk(){if(!running||overlay)return;const f=farmNow(),b=bestCrop();overlay='kupt';
    ov.innerHTML='<div class="c"><div class="t">🌱 Kupt the Botanist<small>“'+(f.rdy?f.rdy+' bed'+(f.rdy>1?'s are':' is')+' sparkling, Kip. Pick '+(f.rdy>1?'them':'it')+'!':f.dry?f.dry+' bed'+(f.dry>1?'s look':' looks')+' thirsty today.':f.emp?'You have '+f.emp+' empty beds waiting for seeds.':'Your farm looks lovely today.')+'”</small></div>'+
      '<div class="b"><button data-a="tip">🌱 Growing tips</button><button data-a="best">📈 What grows best for me?</button><button data-a="deco" class="g">🛋️ Decorate inside the Quokka Shed</button><button data-a="ext" class="g">🏡 Quokka Shed outside look</button><button data-a="bye">👋 See you, Kupt</button></div></div>';ov.hidden=false;}
  function closeTalk(){ov.hidden=true;if(overlay==='kupt')overlay=null;}
  ov.addEventListener('pointerdown',e=>e.stopPropagation());
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target===ov)closeTalk();return;}const a=b.dataset.a;closeTalk();
    if(a==='tip'){S.kuptTip=((S.kuptTip||0)+1)%TIPS.length;say([{who:'Kupt',text:TIPS[S.kuptTip]}]);}
    if(a==='best'){const B=bestCrop();say([{who:'Kupt',text:B?'Of the seeds you have, '+B.C.name+' earns the most per day: '+B.C.yield+' a harvest at '+B.C.sell+' coins each, ready in '+B.C.days+' day'+(B.C.days>1?'s':'')+'.':'Plant anything you like, Kip. Every crop is a good start.'}]);}
    if(a==='deco')openEd();if(a==='ext')openExt();});
  QSHED.talk=talk;
  /* ---------- the outside look panel ---------- */
  const PAL=['#e9dcc0','#f8f6ef','#f0d8a8','#cfe0c8','#c8dce8','#f0c8c0','#b8d0b0','#8fb0c8','#d8a070','#a8743f','#7a5a40','#5a6a7a'];
  const RPAL=['#7a9aa8','#a7aeb2','#c8604a','#a83a2a','#4a6a5a','#3a4a6a','#8a6a4a','#5a5a5e'];
  const ITEMS=[{id:'tile',n:'Tiled roof',p:60},{id:'cross',n:'Window cross bars',p:15},{id:'shut',n:'Shutters',p:40},{id:'deck',n:'Timber deck',p:80},{id:'verandah',n:'Verandah',p:150},
    {id:'picket',n:'Picket fence',p:40},{id:'rustic',n:'Rustic fence',p:30},{id:'lattice',n:'Lattice screens',p:50},{id:'flowers',n:'Flower beds',p:30}];
  const ownX=id=>!!(S.shedOwn&&S.shedOwn[id]);const priceX=id=>(ITEMS.find(i=>i.id===id)||{}).p||0;
  const xo=document.createElement('div');xo.id='qsExt';xo.hidden=true;document.body.appendChild(xo);
  const css2=document.createElement('style');css2.textContent=`#qsExt{position:fixed;right:max(10px,env(safe-area-inset-right,0px));top:max(10px,env(safe-area-inset-top,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 20px));z-index:72;background:#fbf4e4;border:3px solid #8a5a36;border-radius:16px;box-shadow:0 5px 0 #5e3c22;font:600 13px system-ui,sans-serif;color:#3a2a1a;display:flex;flex-direction:column}
#qsExt .hd{display:flex;align-items:center;gap:6px;background:#8a5a36;color:#fbf4e4;padding:8px 10px;border-radius:12px 12px 0 0}#qsExt .hd b{flex:1;font-size:14px}#qsExt .bd{overflow:auto;padding:4px 10px 10px}#qsExt h4{margin:10px 0 5px;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:#8a5a36}
#qsExt .sw{display:flex;flex-wrap:wrap;gap:6px}#qsExt .sw span{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #c8b898;cursor:pointer}#qsExt .sw span.on{box-shadow:0 0 0 3px #3aa860}
#qsExt .op{display:flex;flex-wrap:wrap;gap:6px}#qsExt button{border:0;border-radius:12px;padding:6px 10px;background:#e8d8b8;color:#5e3c22;font:700 12px system-ui;cursor:pointer}#qsExt button.on{background:#3aa860;color:#fff}#qsExt .coin{background:#fff3d0;color:#7a5a20;border-radius:10px;padding:3px 8px}`;document.head.appendChild(css2);
  function setLook(o){S.shedLook=Object.assign(look(),o);try{save();}catch(e){}buildShed();renderExt();try{QSHED.onLook&&QSHED.onLook();}catch(e){}}
  function want(id,o){if(id&&!ownX(id)){const p=priceX(id);if(S.coins<p){toast('Not enough coins',1.6);return;}S.coins-=p;S.shedOwn=S.shedOwn||{};S.shedOwn[id]=1;try{updateHud();}catch(e){}toast('🏡 '+(ITEMS.find(i=>i.id===id).n)+' · yours to keep',1.8);}setLook(o);}
  function opt(lbl,on,act,id){return '<button data-x="'+act+'" class="'+(on?'on':'')+'">'+lbl+(id&&!ownX(id)?' · 🪙 '+priceX(id):'')+'</button>';}
  function sw(list,cur,key){return '<div class="sw">'+list.map(c=>'<span data-c="'+key+'|'+c+'" class="'+(c===cur?'on':'')+'" style="background:'+c+'"></span>').join('')+'</div>';}
  function renderExt(){const L2=look();xo.innerHTML='<div class="hd"><b>🏡 Quokka Shed outside</b><span class="coin">🪙 '+Math.floor(S.coins).toLocaleString('en-AU')+'</span><button data-x="close">✓ Done</button></div><div class="bd">'+
    '<h4>Walls</h4>'+sw(PAL,L2.wall,'wall')+
    '<h4>Roof</h4><div class="op">'+opt('Tin',L2.roofType==='tin','roof:tin')+opt('Tiles',L2.roofType==='tile','roof:tile','tile')+'</div><div style="height:6px"></div>'+sw(RPAL,L2.roof,'roof')+
    '<h4>Windows</h4><div class="op">'+opt('Plain',L2.win==='plain','win:plain')+opt('Cross bars',L2.win==='cross','win:cross','cross')+opt('No shutters',!L2.shutters,'shut:none')+opt('Shutters',!!L2.shutters,'shut:on','shut')+'</div><div style="height:6px"></div>Trim'+sw(PAL.concat(['#3a3e48']),L2.trim,'trim')+(L2.shutters?'Shutters'+sw(RPAL.concat(['#5a8a7a','#c8a040']),L2.shutters,'shutters'):'')+
    '<h4>Door</h4>'+sw(['#5a8a7a','#c8604a','#3a5a8a','#f2c230','#8a5a36','#f8f6ef','#3a3e48','#b48ae6'],L2.door,'door')+
    '<h4>Porch</h4><div class="op">'+opt('None',!L2.porch,'porch:none')+opt('Timber deck',L2.porch==='deck','porch:deck','deck')+opt('Verandah',L2.porch==='verandah','porch:verandah','verandah')+'</div>'+
    '<h4>Yard</h4><div class="op">'+opt('No fence',!L2.fence,'fence:none')+opt('Picket fence',L2.fence==='picket','fence:picket','picket')+opt('Rustic fence',L2.fence==='rustic','fence:rustic','rustic')+'</div><div style="height:6px"></div><div class="op">'+
      opt(L2.lattice?'Lattice screens ✓':'Lattice screens',L2.lattice,'lattice','lattice')+opt(L2.flowers?'Flower beds ✓':'Flower beds',L2.flowers,'flowers','flowers')+'</div>'+
    '<p style="font-weight:500;color:#6a5a4a">Colours are free. Pieces with a price are bought once, then you can switch them on and off any time.</p></div>';}
  xo.addEventListener('pointerdown',e=>e.stopPropagation());
  xo.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){const [key,v]=c.dataset.c.split('|');setLook({[key]:v});return;}const b=e.target.closest('[data-x]');if(!b)return;const a=b.dataset.x,L2=look();
    if(a==='close'){closeExt();return;}const [k2,v]=a.split(':');
    if(k2==='roof')want(v==='tile'?'tile':null,{roofType:v});if(k2==='win')want(v==='cross'?'cross':null,{win:v});
    if(k2==='shut')want(v==='on'?'shut':null,{shutters:v==='on'?(L2.shutters||'#5a8a7a'):null});if(k2==='porch')want(v==='none'?null:v,{porch:v==='none'?null:v});
    if(k2==='fence')want(v==='none'?null:v,{fence:v==='none'?null:v});if(a==='lattice')want(L2.lattice?null:'lattice',{lattice:!L2.lattice});if(a==='flowers')want(L2.flowers?null:'flowers',{flowers:!L2.flowers});});
  function openExt(){if(!running||VISIT)return;if(zoneOf(player.x)!=='farm'){toast('The Quokka Shed is at Quokka Farm',2);return;}overlay='qsext';try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}renderExt();xo.hidden=false;}
  function closeExt(){xo.hidden=true;if(overlay==='qsext')overlay=null;try{ui.hud.hidden=false;ui.act.hidden=false;updateActButton();}catch(e){}}
  QSHED.openExt=openExt;QSHED.closeExt=closeExt;QSHED.setLook=setLook;
  (function go(){if(!QSHED.drop)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&!QSHED.went){QSHED.went=1;try{tripEnsure('farm');}catch(e){}enter();return;}}catch(e){}setTimeout(go,900);})();
}catch(e){console.error('qshed',e);}})();
