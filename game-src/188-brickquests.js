// ---------- Brick Town quests (Paul, 12 Dec 2026: 'ทำข้อ 1,2 เพราะเป็น quest หลัก จากนั้นทำ 3-5 เป็น side quest หลังจากนั้น ขึ้นเกมได้') ----------
// Gameplay for the detailed Brick Town (parts 188-bricktown + 188-bricktown2, Mine Kit Engine). Two main pieces, then three side quests:
//  1. Bricks are a building material. Once Foreman Ruby has shown Kip the brickworks, shops and businesses in the player Island Builder
//     also need bricks (lib/engines/editor/editor.js brickOf: price/1000, 2..30); the stock is shared with the builder in localStorage
//     'qc-brick' (S.bricks mirrors it for the save), 'qc-brick-on' turns the cost on, 'qc-brick-used' counts bricks laid.
//  2. The brickworks mini-game: '🧱 Make bricks' at the kilns. Three taps with a needle in the green: mix the clay, press the mould, fire
//     the kiln. A batch makes 2 + 2 per good tap (10 for three out of three); 6 batches a real day.
//     1+2 are the main-story line 'brick' (Bricks for the island, giver Gus), opened after 'Island life' (howto) once the ferry is open.
//  3. Fossicker's Luck (Old Nugget): fossick round the waste heaps (each spot once a real day): quartz, garnet, a miner's button, gold.
//  4. Smoko Run (Digger Dan at the pit lookout): each real day Dan fancies one thing from Kip's bag (fish or a crop): coins + 4 bricks.
//  5. Down the Pit (Jodie the haul-truck driver): ride a yellow haul truck down the spiral road, then a postcard of the pit.
// Live with Brick Town v2 (BRICKQ_LIVE, ?nobrickquests = off). QA: window.__BRICKQ (mg, ride, H).
var BRICKQ_LIVE=true;/* live: Paul, 12 Dec 2026 'ขึ้นเกมได้' */
const BRICKQ={on:BRICKQ_LIVE&&typeof BRICK!=='undefined'&&BRICK.on&&BRICK.v2&&!/[?&#]nobrickquests\b/.test(location.search+location.hash)};window.__BRICKQ=BRICKQ;
if(BRICKQ.on)(()=>{
  const H=()=>{S.brick=S.brick||{};return S.brick;};
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,String(v));}catch(e){}return null;};
  const brickGet=()=>Math.max(0,+(LS('qc-brick')||0)||0);
  const brickSet=n=>{LS('qc-brick',Math.max(0,n|0));S.bricks=Math.max(0,n|0);};
  const addBricks=n=>{brickSet(brickGet()+n);H().made=(H().made||0)+n;};
  BRICKQ.bricks=brickGet;
  /* a save carries its bricks (and the builder switch) to a new device */
  setInterval(()=>{try{if(!running||typeof S==='undefined')return;const b=brickGet();if(b===0&&(S.bricks||0)>0&&!H().sync)brickSet(S.bricks);H().sync=1;if(S.bricks!==brickGet())S.bricks=brickGet();
    if(H().metRuby&&LS('qc-brick-on')!=='1')LS('qc-brick-on','1');}catch(e){}},2000);
  const B2=()=>window.__BRICK2||null;
  const inBrk=()=>{try{return zoneOf(player.x)==='brk'&&!!B2();}catch(e){return false;}};
  const W=(lx,lz)=>{const b=B2();return[(b?b.CX:BRICK.CX)+lx,(b?b.CZ:BRICK.CZ)+lz];};
  const walk=(x,z)=>{try{return B2().K.walk(x,z);}catch(e){return true;}};
  function freeSpot(lx,lz){for(let r=0;r<9;r+=.6)for(let a=0;a<16;a++){const t=a/16*6.283,[x,z]=W(lx+Math.cos(t)*r,lz+Math.sin(t)*r);if(walk(x,z)&&walk(x+.6,z)&&walk(x-.6,z)&&walk(x,z+.6)&&walk(x,z-.6))return[x,z];}return W(lx,lz);}
  const SP={};const spot=(k,lx,lz)=>SP[k]||(B2()?(SP[k]=freeSpot(lx,lz)):W(lx,lz));
  const near=(P,r)=>P&&Math.hypot(P[0]-player.x,P[1]-player.z)<r;
  const R=a=>a[Math.random()*a.length|0];
  /* ---------------- the people of Brick Town (Anime Character Engine) ---------------- */
  const NPC={};
  function mkModel(cast,h,patch){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[cast]));if(patch)patch(sp);const C=ANIME_CHARS.create(sp,{gammaOut:true});
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});C.root.scale.setScalar(h*.95/(sp.h||1.6));return C;}
  /* everyone in Brick Town wears a hi-vis work vest (Paul, 12 Dec 2026; Anime Character Engine acc.hivis) */
  const hiVis=(c,hat)=>sp=>{sp.acc=Object.assign({},sp.acc,{hivis:{c},shirt:null,pat:null});if(hat)sp.hat=hat;};
  const npc=(id,o)=>NPC[id]=Object.assign({id,h:1.5,C:null},o);
  npc('ruby',{name:'Foreman Ruby',cast:'bob',where:()=>spot('ruby',-9.6,22.4),patch:hiVis('#f08a2a',{k:'ranger',c:'#f2c230',b:'#d8a020'})});
  npc('dan',{name:'Digger Dan',cast:'remy',where:()=>spot('dan',1.2,1.4),patch:sp=>{hiVis('#e6e23a',{k:'beanie',c:'#f08a2a',b:'#f2c230'})(sp);sp.prop=null;}});
  npc('nugget',{name:'Old Nugget',cast:'hoot',h:1.4,where:()=>spot('nugget',33,-12),patch:sp=>{hiVis('#e6e23a',{k:'sun',c:'#c8a060',b:'#8a5a32'})(sp);sp.prop=null;}});
  npc('jodie',{name:'Jodie',cast:'mina',h:1.45,where:()=>spot('jodie',9,12.5),patch:hiVis('#3a8ad8',{k:'ranger',c:'#f2c230',b:'#d8a020'})});
  npc('ted',{name:'Stationmaster Ted',cast:'bob',h:1.45,where:()=>spot('ted',-32.6,-21.4),patch:sp=>{hiVis('#f59a1c',{k:'captain',c:'#2a3a5a',b:'#f2c230'})(sp);sp.fur='#7c7470';sp.fur2='#b8aca4';}});
  const npcAt=k=>{const n=NPC[k];return n.x!=null?[n.x,n.z]:n.where();};
  function npcTick(dt){const on=running&&!VISIT&&inBrk();for(const k in NPC){const n=NPC[k];
    if(on&&!n.C){try{const P=n.where();n.x=P[0];n.z=P[1];n.C=mkModel(n.cast,n.h,n.patch);n.C.root.position.set(n.x,groundY(n.x,n.z),n.z);scene.add(n.C.root);}catch(e){console.warn('brickq npc',e);n.C=null;}}
    else if(!on&&n.C){scene.remove(n.C.root);n.C=null;}
    if(n.C){const dx=player.x-n.x,dz=player.z-n.z;if(Math.hypot(dx,dz)<7){const a=Math.atan2(dx,dz),r=n.C.root.rotation.y,df=((a-r+Math.PI*3)%(Math.PI*2))-Math.PI;n.C.root.rotation.y=r+df*Math.min(1,dt*4);}try{n.C.update(dt,0);}catch(e){}}}}
  /* the free hi-vis vest: the stationmaster hands it over on Kip's first visit; Kip wears it whenever he is in Brick Town */
  function giveVest(){const h=H();if(h.vest)return;h.vest=1;save();
    say([{who:'Stationmaster Ted',text:'Welcome to Brick Town! Hold on there, young fella, nobody walks round a mine town without one of these.'},
      {who:'Stationmaster Ted',text:'Here: your own hi-vis vest, free from the town. Bright orange and silver, so the haul trucks see you coming.'},
      {who:'🦺 Got a hi-vis vest',text:'Kip wears it whenever he is in Brick Town.'}]);}
  BRICKQ.giveVest=giveVest;
  setInterval(()=>{try{if(running&&!VISIT&&inBrk()&&!H().vest&&!transit&&!overlay&&!dlgOpen()&&fadeTarget<.5)giveVest();}catch(e){}},700);
  function kipVest(){try{const want=inBrk()&&!!H().vest;for(const a of ANIME.list){if(a.id!=='kip'||!a.C||!a.C.hivis)continue;if(a.C.hivis.visible!==want)a.C.hivis.visible=want;}}catch(e){}}
  /* ---------------- 2. the brickworks mini-game ---------------- */
  const KILN=()=>spot('kiln',-6.4,23.4);
  const BATCHES=6;
  function batchesLeft(){const h=H(),d=RDAY();if(h.mgDay!==d){h.mgDay=d;h.mgN=0;}return BATCHES-(h.mgN||0);}
  const MG={el:null};BRICKQ.mg=MG;
  function mgOpen(){if(MG.el)return;if(batchesLeft()<=0){say([{who:'Foreman Ruby',text:'The kilns are full for today, Kip. Come back tomorrow and we’ll fire another lot.'}]);return;}
    const el=document.createElement('div');el.id='brkMG';el.style.cssText='position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(40,20,10,.35);font-family:inherit';
    el.innerHTML='<div style="width:min(92vw,420px);background:#fbf3e4;border:3px solid #8a5a32;border-radius:16px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.3);color:#3a2a1e;text-align:center">'+
      '<div style="font-weight:700;font-size:18px">🧱 Brickworks</div><div id="brkMGst" style="margin:6px 0 10px;font-size:14px"></div>'+
      '<div style="position:relative;height:30px;border-radius:15px;background:#e8d6b8;overflow:hidden;border:2px solid #b08050"><div id="brkMGg" style="position:absolute;top:0;bottom:0;background:#6ab04c"></div><div id="brkMGn" style="position:absolute;top:-2px;bottom:-2px;width:5px;background:#b8402a;border-radius:3px"></div></div>'+
      '<div id="brkMGdots" style="margin:10px 0;font-size:20px;letter-spacing:6px"></div>'+
      '<button id="brkMGb" class="btn" style="font-size:18px;padding:10px 28px">Tap!</button> <button id="brkMGx" class="btn" style="font-size:14px;padding:8px 12px;opacity:.8">Close</button></div>';
    document.getElementById('app').appendChild(el);MG.el=el;overlay='brickmg';
    const ST=[['Mix the clay','Tap when the needle is in the green: water and red clay, just right.',.30,1.1],['Press the mould','Press when the needle is in the green: a clean, square brick.',.22,1.45],['Fire the kiln','Open the damper in the green: hot enough, not too hot.',.15,1.85]];
    const g={i:0,hits:[],t:0,lock:0,c:0,w:0,sp:0};MG.g=g;
    const setStage=()=>{const s=ST[g.i];g.w=s[2];g.c=.15+Math.random()*(.7-g.w)+g.w/2;g.sp=s[3];g.t=Math.random()*2;el.querySelector('#brkMGst').innerHTML='<b>'+(g.i+1)+'/3 · '+s[0]+'</b><br>'+s[1];
      const gg=el.querySelector('#brkMGg');gg.style.left=((g.c-g.w/2)*100)+'%';gg.style.width=(g.w*100)+'%';el.querySelector('#brkMGdots').textContent=[0,1,2].map(i=>i<g.hits.length?(g.hits[i]?'🟩':'🟥'):'⬜').join('');};
    const pos=()=>.5-.5*Math.cos(g.t*g.sp*Math.PI);
    let last=performance.now();const loop=now=>{if(!MG.el)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!g.lock)g.t+=dt;el.querySelector('#brkMGn').style.left='calc('+(pos()*100)+'% - 2px)';requestAnimationFrame(loop);};
    const tap=()=>{if(g.lock||g.i>=3)return;const p=pos(),hit=Math.abs(p-g.c)<=g.w/2;g.hits.push(hit);try{sfx&&sfx(hit?'pop':'tick');}catch(e){}g.lock=1;
      el.querySelector('#brkMGdots').textContent=[0,1,2].map(i=>i<g.hits.length?(g.hits[i]?'🟩':'🟥'):'⬜').join('');
      setTimeout(()=>{g.lock=0;g.i++;if(g.i<3)setStage();else mgDone(g.hits.filter(Boolean).length);},650);};
    MG.tap=tap;el.querySelector('#brkMGb').onclick=tap;el.querySelector('#brkMGx').onclick=()=>mgClose();
    MG.key=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap();}if(e.key==='Escape')mgClose();};addEventListener('keydown',MG.key,true);
    setStage();requestAnimationFrame(loop);}
  function mgClose(){if(!MG.el)return;MG.el.remove();MG.el=null;removeEventListener('keydown',MG.key,true);if(overlay==='brickmg')overlay=null;}
  function mgDone(h){mgClose();const n=(h===3?10:2+2*h)+(H().trowel?2:0),d=H();d.mgN=(d.mgN||0)+1;d.batches=(d.batches||0)+1;addBricks(n);save();
    popText('+'+n+' 🧱 bricks ('+brickGet()+')',{x:player.x,y:2.2,z:player.z});
    const L=h===3?'Three out of three! Ten perfect bricks, Rottnest will love these.':h===2?'Good batch, '+n+' bricks. A touch more care and they’d all be perfect.':h===1?n+' bricks. Some cracked in the kiln, but that’s how you learn.':'Only two came out whole. Don’t worry, my first lot was all rubble!';
    say([{who:'Foreman Ruby',text:L+' ('+batchesLeft()+' batches left today)'}]);}
  /* ---------------- 3. fossicking round the waste heaps ---------------- */
  const FINDS=[['nothing',.36],['quartz',.24,'a chunk of milky quartz',3],['garnet',.18,'a little red garnet',8],['button',.12,'an old miner’s brass button',5],['gold',.10,'a GOLD NUGGET',40]];
  let FSP=null;function fossSpots(){if(FSP)return FSP;const b=B2();if(!b)return[];FSP=[];b.MK.HEAPS.forEach((hp,hi)=>{for(let a=0;a<12&&FSP.filter(f=>f.h===hi).length<2;a++){const t=a/12*6.283+hi,r=hp.r*.92*Math.max(hp.sx,hp.sz)+1.1;
      const [x,z]=W(hp.x+Math.cos(t)*r,hp.z+Math.sin(t)*r);if(walk(x,z)&&!FSP.some(f=>Math.hypot(f.x-x,f.z-z)<5))FSP.push({i:FSP.length,h:hi,x,z});}});return FSP;}
  function fossick(f){const h=H(),d=RDAY();if(h.fossDay!==d){h.fossDay=d;h.fossed=[];}const lim=h.pick?2:1;if(h.fossed.filter(i=>i===f.i).length>=lim){toast('Already fossicked here today. Try another heap.',2.2);return;}h.fossed.push(f.i);
    let u=Math.random(),k=FINDS[0];if(h.pan&&Math.random()<.1)k=FINDS[4];else for(const F of FINDS){if(u<F[1]){k=F;break;}u-=F[1];}try{sfx&&sfx('pop');}catch(e){}
    if(k[0]==='nothing'){popText('Just red dirt…',{x:player.x,y:2.2,z:player.z});save();return;}
    h.finds=(h.finds||0)+1;h.box=h.box||{};h.box[k[0]]=(h.box[k[0]]||0)+1;const pay=k[3];S.coins+=pay;S.earned=(S.earned||0)+pay;save();
    popText('Found '+k[2]+'! +'+pay+' coins',{x:player.x,y:2.2,z:player.z});if(k[0]==='gold')toast('✨ A gold nugget! Old Nugget will want to see this.',3);
    if(step('bq_foss')===1&&h.finds>=5)toast('Five finds! Show Old Nugget your treasures.',3);}
  /* ---------------- 4. Digger Dan's smoko ---------------- */
  const WISH=()=>{const h=H(),d=RDAY();if(h.wishDay!==d){h.wishDay=d;h.fed=0;const L=['fish'].concat(Object.keys(CROPS).filter(k=>k!=='fish'&&!CROPS[k].lock&&!CROPS[k].tree).slice(0,4));h.wish=R(L);}return h.wish;};
  const wName=k=>k==='fish'?'a fish':((CROPS[k]&&('a '+CROPS[k].name.toLowerCase()))||k);
  function smoko(){const h=H(),k=WISH();if(h.fed){say([{who:'Digger Dan',text:'Still full from smoko, mate! See you tomorrow.'}]);return;}
    let usePie=false;if(!((S.inv&&S.inv[k])||0)&&(h.pies||0)>0)usePie=true;
    if(!usePie&&!((S.inv&&S.inv[k])||0)){say([{who:'Digger Dan',text:'Smoko’s at ten! Today I’m dreaming of '+wName(k)+'. Got one in your bag? Or a meat pie from the bakery, I never say no to a pie.'}]);return;}
    if(usePie)h.pies--;else S.inv[k]--;h.fed=1;h.smoko=(h.smoko||0)+1;const pay=rw(15);S.coins+=pay;S.earned=(S.earned||0)+pay;addBricks(4);save();popText('+'+pay+' coins · +4 🧱',{x:player.x,y:2.2,z:player.z});
    const L=[{who:'Digger Dan',text:(usePie?'A hot meat pie! Even better.':'You beauty! '+wName(k).replace(/^an? /,'').replace(/^./,c=>c.toUpperCase())+' for smoko.')+' Here, a few coins and four bricks off the reject pile. They’re only a bit wonky.'}];
    if(step('bq_smoko')===1&&h.smoko>=3){adv('bq_smoko',L);return;}say(L);}
  /* ---------------- 5. the haul-truck ride ---------------- */
  const RIDE={on:false};BRICKQ.ride=RIDE;
  function ride(){const b=B2();if(!b||!b.TR||!b.TR.length||RIDE.on)return;const T=b.TR[0],P=b.PIT;const y0=P.road.getPointAt(0).y,y1=P.road.getPointAt(1).y;const top=y0>y1?0:1;
    RIDE.on=true;RIDE.T=T;RIDE.t=0;RIDE.dur=18;RIDE.top=top;RIDE.back=[player.x,player.z];T.w=999;player.bike=false;transit=true;
    say([{who:'Jodie',text:'Hop up in the cab! Hold on to your hat, it’s a long way down.'}]);
    let lt=performance.now();const tick=()=>{if(!RIDE.on)return;const nw=performance.now(),dt=Math.min(.5,(nw-lt)/1000);lt=nw;RIDE.t+=dt;let k=Math.min(1,RIDE.t/(RIDE.dur*.5)),u=RIDE.t<RIDE.dur*.5?k:1-Math.min(1,(RIDE.t-RIDE.dur*.5)/(RIDE.dur*.5));
      const uu=top===0?u:1-u,q=Math.min(.999,Math.max(.001,uu)),p=P.road.getPointAt(q),tg=P.road.getTangentAt(q);T.u=q;T.g.position.copy(p);T.g.rotation.y=Math.atan2(-tg.z,tg.x)+((top===0)===(RIDE.t<RIDE.dur*.5)?0:Math.PI);T.ld.visible=RIDE.t>RIDE.dur*.5;
      const w=new THREE.Vector3();T.g.getWorldPosition(w);player.x=w.x;player.z=w.z;try{player.mesh.position.set(w.x,w.y+.35,w.z);}catch(e){}transit=true;
      if(RIDE.t>=RIDE.dur){RIDE.on=false;T.w=1;transit=false;const [x,z]=RIDE.back;player.x=x;player.z=z;try{player.mesh.position.set(x,groundY(x,z),z);}catch(e){}try{updateCamera(0,true);}catch(e){}
        S.pc=S.pc||{};const first=!S.pc.brkhaul;if(first)S.pc.brkhaul=S.day||1;H().rode=(H().rode||0)+1;save();
        const L=[{who:'Jodie',text:'Down to the bottom and back up with a load of clay. Not bad for your first shift, Kip!'}];if(first)L.push({who:'📮 Postcard',text:'Haul truck ride · Brick Town (in your album)'});
        if(step('bq_pit')===1)adv('bq_pit',L);else say(L);return;}
      requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  /* ---------------- side quests (moved on by this part only) ---------------- */
  const step=id=>(S.sq&&S.sq[id])||0;const QS={};
  function quest(q){q.zone='brk';q.mood=q.mood||'heart';q.steps.forEach(s=>{if(!s.zone)s.zone='brk';s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i>=q.steps.length){const pay=rw(q.coins);S.coins+=pay;L.push({who:(q.mood==='funny'?'\u{1F602} ':'\u{1F49B} ')+'Side quest complete',text:q.title+' · +'+pay+' coins. '+q.outro});if(S.track==='sq_'+id)S.track=null;}
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  quest({id:'bq_foss',title:'Fossicker’s Luck',giver:'Old Nugget',coins:100,
    desc:'Old Nugget has fossicked the Brick Town heaps for fifty years. He swears the miners threw out treasure with the waste rock, and he wants a young pair of eyes to prove it.',
    steps:[{l:'Talk to Old Nugget by the waste heaps',tp:()=>npcAt('nugget')},{get l(){return 'Fossick round the waste heaps: 5 finds ('+Math.min(5,H().finds||0)+'/5)';},tp:()=>{const h=H(),d=RDAY(),done=h.fossDay===d?h.fossed||[]:[];let b=null,bd=1e9;fossSpots().forEach(f=>{if(done.includes(f.i))return;const dd=Math.hypot(f.x-player.x,f.z-player.z);if(dd<bd){bd=dd;b=[f.x,f.z];}});return b;}},
      {l:'Show Old Nugget your finds',tp:()=>npcAt('nugget')}],
    outro:'Old Nugget keeps your best find on his windowsill “for luck”.'});
  quest({id:'bq_smoko',title:'Smoko Run',giver:'Digger Dan',coins:80,mood:'funny',
    desc:'Digger Dan drives a loader in the pit and lives for smoko, the ten o’clock break. The bakery’s pies are gone by nine, and Dan is getting grumpy.',
    steps:[{l:'Talk to Digger Dan at the pit lookout',tp:()=>npcAt('dan')},{get l(){return 'Bring Dan his smoko on 3 days ('+Math.min(3,H().smoko||0)+'/3) · today: '+wName(WISH());},tp:()=>npcAt('dan')}],
    outro:'Dan still waves from his loader every time Kip comes to town, and the reject bricks keep coming.'});
  quest({id:'bq_pit',title:'Down the Pit',giver:'Jodie',coins:90,
    desc:'Jodie drives the yellow haul trucks up and down the spiral road all day. She says nobody really knows Brick Town until they’ve seen the bottom of the pit.',
    steps:[{l:'Talk to Jodie by the haul road',tp:()=>npcAt('jodie')},{l:'Ride a haul truck down the pit with Jodie',tp:()=>npcAt('jodie')},{l:'Take a postcard photo of the pit from the lookout',tp:()=>W(2.2,4)}],
    outro:'Jodie pinned your postcard of the pit in the truck cab.'});
  /* the pit postcards (the photo button finds these; the truck ride gives its own) */
  try{[['brkpit','Brick Town open pit','place',()=>[W(2.2,4)],4.5],['brkworks','Brick Town brickworks','place',()=>[W(-6.4,23.4)],4],['brkhall','Brick Town hall','place',()=>[(()=>{let g=false;try{g=GOLDST;}catch(e){}return g?W(-30.4,3.4):W(-31.2,-2.6);})()],4],
      ['brkhaul','Haul truck ride','place',()=>[],1]].forEach(([id,name,cat,pos,r])=>PCS.push({id,name,zone:'brk',cat,pos,r}));PC_TOTAL=PCS.filter(p=>!isSpecial(p.cat)).length;
    if(typeof PC_HINTS!=='undefined')Object.assign(PC_HINTS,{brkpit:'Brick Town open pit · from the lookout at the end of the main street',brkworks:'Brick Town brickworks · the domed kilns',brkhall:'Brick Town hall · the clock tower',brkhaul:'Haul truck ride · ride with Jodie'});}catch(e){console.warn('brickq pc',e);}
  setInterval(()=>{try{if(step('bq_pit')===2&&S.pc&&S.pc.brkpit)adv('bq_pit',[{who:'Jodie',text:'That’s the shot! Every terrace, all the way down.'}]);}catch(e){}},1200);
  /* the way to Brick Town for the arrows: the ferry from the island, then the train from any city station */
  function wayThere(){let z;try{z=zoneOf(player.x);}catch(e){return null;}if(z==='brk')return null;
    const R2=window.__RAIL2,ST=R2&&R2.STATIONS;
    if(ST){/* train system 2 (live 12 Dec 2026): ferry to Fremantle, into Fremantle Station, the Brick Town shuttle from Platform 2 */
      if(z==='r2brk')return{x:ST.brk.x,z:1.45,label:'Gate · out to Brick Town'};
      if(z==='r2fre'){const t=ST.fre.tracks.find(t=>t.line==='BR');return{x:ST.fre.x,z:t.pz,label:'Brick Town shuttle · Platform 2 (over the footbridge)'};}
      for(const k in ST)if(z==='r2'+k)return{x:ST[k].x,z:-1.9,label:'Loop line to Fremantle · change for Brick Town'};
      if(z==='freo'){const T=HUBS.train.stops.freo;if(T)return{x:T.x,z:T.z,label:'Enter Fremantle Station · Brick Town shuttle'};}
      for(const k in ST)if(ST[k].town===z&&HUBS.train.stops[z]){const T=HUBS.train.stops[z];return{x:T.x,z:T.z,label:'Enter '+ST[k].title+' · train to Fremantle'};}
      if(z==='island'){const F=HUBS.ferry.stops.island;return{x:F.x,z:F.z,label:'Ferry to Fremantle · then the Brick Town train'};}
      const F=HUBS.ferry.stops[z];if(F)return{x:F.x,z:F.z,label:'Ferry to Fremantle'};return null;}
    if(z==='island'){const F=HUBS.ferry.stops.island;return{x:F.x,z:F.z,label:'Ferry to the city · then the train to Brick Town'};}
    const T=HUBS.train.stops[z];if(T)return{x:T.x,z:T.z,label:'Train to Brick Town'};const F=HUBS.ferry.stops[z];if(F)return{x:F.x,z:F.z,label:'Ferry to the city'};return null;}
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const s=q.steps[step(id)];if(!s)return null;
    if(!inBrk())return wayThere();const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;};
  /* ---------------- 1. the main-story line 'brick' ---------------- */
  const wbu=()=>+(LS('qc-brick-used')||0)||0;
  const inB=(P,label)=>P?{x:P[0],z:P[1],label}:null;
  const CH={title:'Bricks for the island',giver:'Gus',coins:150,
    intro:'Kip, Rottnest is growing faster than the timber can keep up. Shops need something sturdier: bricks! The best ones come from Brick Town, out in the red country. Take the ferry to Fremantle, then the Brick Town train from Platform 2 at Fremantle Station. Ask for Foreman Ruby at the brickworks.',
    outro:'A brick shop on Rottnest! Ruby will be proud. From now on, shops need bricks: make them at the Brick Town brickworks whenever you visit.',
    steps:[
      ['Go to Brick Town: ferry to Fremantle, then the Brick Town train',{check:()=>!!(H().visited||(S.seenZ&&S.seenZ.brk)),at:()=>{const w=wayThere();return w;}}],
      ['Meet Foreman Ruby at the brickworks',{check:()=>!!H().metRuby,at:()=>inBrk()?inB(npcAt('ruby'),'Foreman Ruby · brickworks'):wayThere()}],
      ['Make your first batch of bricks at the kilns',{check:()=>(H().batches||0)>=1,at:()=>inBrk()?inB(KILN(),'🧱 Make bricks'):wayThere()}],
      ['Make 20 bricks',{check:()=>(H().made||0)>=20,at:()=>inBrk()?inB(KILN(),'🧱 Make bricks'):wayThere()}],
      ['Build a shop with bricks in the Island Builder (Menu → Play → Island Builder)',{check:()=>{if(wbu()>0)return true;return false;},at:()=>null}]]};
  const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();if(!D.brick)D.brick={name:'Brick Town',short:'Brick Town',chapters:[CH]};return D;};
  STORY_ORDER.push('brick');
  const opened=()=>!!(S.story&&(S.story.howto||0)>=1);/* Paul, 12 Dec 2026: the ferry to Fremantle Station opens when this line starts (part 188-rail2), so it no longer waits for freoUnlocked */
  const _so=storyOpen;storyOpen=function(a){if(a==='brick')return opened()||!!H().visited;return _so(a);};
  const _st=storyTarget;storyTarget=function(a){if(a!=='brick')return _st(a);const c=storyChap('brick');if(!c)return null;const s=chapSteps(c).find(x=>!stepDone(x));return s?stepTarget(s):null;};
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;if(inBrk()&&!H().visited){H().visited=1;save();}
    S.storyIntro=S.storyIntro||{};if(!storyOpen('brick')||S.storyIntro['brick:0']||((S.story||{}).brick||0)>0)return;
    S.storyIntro['brick:0']=1;save();say([{who:'Gus',text:CH.intro},{who:'New chapter',text:'Brick Town · '+CH.title+'. Open Quests to track it, then tap Take me there.'}]);}catch(e){}},1500);
  function talkRuby(){const h=H();if(!h.metRuby){h.metRuby=1;LS('qc-brick-on','1');save();
      say([{who:'Foreman Ruby',text:'So you’re the café quokka from Rottnest! Gus wrote ahead. Welcome to Brick Town.'},
        {who:'Foreman Ruby',text:'Every brick here starts as red clay from the pit. We mix it, press it in the mould and fire it in those domed kilns.'},
        {who:'Foreman Ruby',text:'Have a go yourself: tap Make bricks by the kilns. Three good taps and you’ve got a perfect batch. Six batches a day, the kilns need their rest.'},
        {who:'Foreman Ruby',text:'From now on, shops on your island need bricks in the Island Builder. Make plenty while you’re here!'}]);return;}
    say([{who:'Foreman Ruby',text:R(['How are the bricks treating you, Kip? You’ve got '+brickGet()+' in your stock.','The kilns are hot. Fancy firing a batch?','Old Nugget reckons there’s gold in the heaps. Fifty years, and he’s found three nuggets.'])}]);}
  /* ---------------- the shops of Brick Town (Paul, 12 Dec 2026: 'เพิ่มให้ร้านต่างๆ ซื้อของได้') ----------------
     Every shop with a sign sells something: food (coins -> stamina), pies for Digger Dan's smoko, bricks by the pallet, and three tools that
     help the brickworks and fossicking. Item ids for other parts: S.brick.pies, S.brick.trowel, S.brick.pan, S.brick.pick. */
  const food=(n,p,st)=>({n,p,note:'+'+st+' stamina',buy:()=>{try{eat(st,n);}catch(e){S.stamina=Math.min(100,(S.stamina||0)+st);}toast(n+', lovely!',2);}});
  const tool=(k,n,p,note,msg)=>({n,p,note,lock:()=>H()[k]?'Already yours':null,buy:()=>{H()[k]=1;say([{who:'🧰 '+n,text:msg}]);}});
  const LORE=['Gazette: the town hall clock has run five minutes fast since 1931. Nobody wants it fixed.','Gazette: haul truck driver Jodie wins the Golden Shovel award, again.','Gazette: brickworks smash record, 40,000 bricks in a week!','Gazette: kangaroo spotted reading the bus timetable at the main street stop.','Gazette: Old Nugget claims his 4th gold nugget. Witnesses unconvinced.'];
  const SHOPDEF={
    'BAKERY':{ic:'🥧',n:'Bakery',sub:'Fresh from the oven',m:[{n:'Meat pie for smoko',p:7,note:'In your bag for Digger Dan’s smoko',buy:()=>{H().pies=(H().pies||0)+1;toast('🥧 A hot meat pie in the bag ('+H().pies+'). Digger Dan never says no to one!',2.6);}},food('Sausage roll',6,18),food('Lamington',5,12)]},
    'RED DIRT CAFE':{ic:'☕',n:'Red Dirt Cafe',sub:'Coffee with a view of the dust',m:[food('Flat white',5,8),food('Iced coffee',7,14),food('Damper with golden syrup',8,20)]},
    'GENERAL STORE':{ic:'🛒',n:'General Store',sub:'Everything a miner forgets',m:[food('Bottle of water',3,10),food('Trail mix',5,14),{n:'Two pies for the road',p:13,note:'For Digger Dan’s smoko',buy:()=>{H().pies=(H().pies||0)+2;toast('🥧 Two pies in the bag ('+H().pies+')',2.2);}}]},
    'HARDWARE':{ic:'🔨',n:'Hardware',sub:'Nails, bricks and good advice',m:[{n:'Pallet of 5 bricks',p:40,get note(){return 'Up to 3 a day · '+palLeft()+' left today';},lock:()=>palLeft()<=0?'Sold out today':null,buy:()=>{const h=H();h.palN=(h.palN||0)+1;addBricks(5);save();popText('+5 🧱 ('+brickGet()+')',{x:player.x,y:2.2,z:player.z});}},
      tool('trowel','Brick trowel',90,'+2 bricks from every kiln batch','Ruby will love this. Every batch you fire now gives two extra bricks.')]},
    'PICK & SHOVEL':{ic:'⛏️',n:'Pick & Shovel',sub:'Mining supplies since forever',m:[tool('pan','Gold pan',60,'Twice the chance of gold when fossicking','Swirl, tip, look for the glint. Gold turns up twice as often now.'),
      tool('pick','Sturdy pick',80,'Fossick each spot twice a day','A proper pick! Every fossick spot can be worked twice a day now.')]},
    'MINERS ARMS':{ic:'🍺',n:'Miners Arms',sub:'Counter meals all day',m:[food('Steak sandwich',16,34),food('Miner’s breakfast',20,44),food('Lemon squash',4,8)]},
    'COMMERCIAL HOTEL':{ic:'🏨',n:'Commercial Hotel',sub:'Dining room open',m:[food('Counter lunch',18,40),food('Roast of the day',22,48),food('Ginger beer',4,8)]},
    'POST OFFICE':{ic:'📮',n:'Post Office',sub:'Letters home',m:[{n:'Postcard home to Mum & Dad',p:4,note:'They love hearing from you',buy:()=>{H().cards=(H().cards||0)+1;say([{who:'📮 Post Office',text:'“Dear Mum and Dad, I made real bricks today! The town is red and dusty and everyone wears orange. Love, Kip.” Posted!'}]);}},food('Barley sugar',2,5)]},
    'DRAPERY':{ic:'🧵',n:'Drapery',sub:'Hats, socks and cool things',m:[food('Cooling neck scarf',12,16),food('Fresh work socks',6,8)]},
    'CHEMIST':{ic:'🧴',n:'Chemist',sub:'For the outback sun',m:[food('Sunscreen',6,10),food('Lip balm',3,4)]},
    'NEWSAGENT':{ic:'📰',n:'Newsagent',sub:'Papers and ice blocks',m:[{n:'The Brick Town Gazette',p:3,note:'Local news',buy:()=>{say([{who:'📰 The Brick Town Gazette',text:R(LORE)}]);}},food('Ice block',3,8)]}};
  function palLeft(){const h=H(),d=RDAY();if(h.palDay!==d){h.palDay=d;h.palN=0;}return 3-(h.palN||0);}
  function shopFront(sh){const b=B2();const fd=sh.d/2+1.3;return W(sh.x+Math.sin(sh.rot)*fd,sh.z+Math.cos(sh.rot)*fd);}
  function openShop(def){if(!running||overlay)return;const opts=def.m.map((it,i)=>{const lk=it.lock?it.lock():null;
      return{id:'bk'+i,name:it.n,note:it.note||'',lock:lk,fare:it.p,btn:'Buy',ride:()=>{try{it.buy();}catch(e){console.warn(e);}try{save();}catch(e){}}};});
    openTravel(def.ic+' '+def.n,def.sub,opts,'Brick Town shops · coins only');opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});}
  BRICKQ.SHOPDEF=SHOPDEF;BRICKQ.openShop=openShop;
  /* ---------------- tap points ---------------- */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!inBrk()||RIDE.on)return T;
    for(let i=T.length-1;i>=0;i--)if(/^Brickworks$/.test(T[i].label||''))T.splice(i,1);
    const K=KILN();if(H().metRuby)T.push({x:K[0],z:K[1],r:2.8,label:'🧱 Make bricks · '+batchesLeft()+' batches left today · you have '+brickGet(),act:mgOpen});
    else T.push({x:K[0],z:K[1],r:2.8,label:'Brickworks · ask Foreman Ruby first',act:talkRuby});
    const TD=npcAt('ted');T.push({x:TD[0],z:TD[1],r:2.4,label:'Talk to Stationmaster Ted',act:()=>{if(!H().vest){giveVest();return;}
      say([{who:'Stationmaster Ted',text:R(['The shuttle back to Fremantle leaves from the platform behind me. Mind the gap!','That vest suits you, Kip. Ruby will have you making bricks in no time.','The brickworks are down the main street and to the right, past the hotel.'])}]);}});
    const P=npcAt('ruby');T.push({x:P[0],z:P[1],r:2.4,label:'Talk to Foreman Ruby',act:talkRuby});
    const N=npcAt('nugget');T.push({x:N[0],z:N[1],r:2.4,label:'Talk to Old Nugget',act:()=>{const s=step('bq_foss'),h=H();
      if(s===0)adv('bq_foss',[{who:'Old Nugget',text:'Fifty years I’ve fossicked these heaps, young fella. The miners threw out the waste rock in a hurry, and a hurry misses things.'},{who:'Old Nugget',text:'Walk round the heaps and fossick. Quartz, garnets, the odd brass button, and if your luck’s in… gold! Find five things and show me.'}]);
      else if(s===1&&(h.finds||0)>=5)adv('bq_foss',[{who:'Old Nugget',text:'Well I never! '+Object.keys(h.box||{}).map(k=>({quartz:'Quartz',garnet:'garnets',button:'a miner’s button',gold:'GOLD'}[k])).join(', ')+'. You’ve got the eye, Kip.'}]);
      else say([{who:'Old Nugget',text:s===1?'Keep fossicking! '+(h.finds||0)+' finds so far. Each spot’s worth a look once a day.':'Each spot round the heaps is worth a look once a day. Gold’s still out there, I tell ya.'}]);}});
    const D=npcAt('dan');T.push({x:D[0],z:D[1],r:2.4,label:'Talk to Digger Dan · smoko',act:()=>{if(step('bq_smoko')===0){adv('bq_smoko',[{who:'Digger Dan',text:'Mate, the bakery sold out again and smoko is the best part of my day! You run a café, right?'},{who:'Digger Dan',text:'Bring me something from your bag each day, a fish or something from your garden. I’ll pay, and you can have bricks off the reject pile.'}],()=>smoko());return;}smoko();}});
    const J=npcAt('jodie');T.push({x:J[0],z:J[1],r:2.4,label:step('bq_pit')>=1?'🚛 Ride a haul truck with Jodie':'Talk to Jodie',act:()=>{if(step('bq_pit')===0){adv('bq_pit',[{who:'Jodie',text:'G’day! I drive the haul trucks down the spiral road. Nobody knows Brick Town till they’ve seen the bottom of the pit.'},{who:'Jodie',text:'Tap me again when you’re ready and hop in the cab.'}]);return;}ride();}});
    try{(B2().SHOPS||[]).forEach(sh=>{const def=SHOPDEF[sh.sign];if(!def)return;const P=shopFront(sh);if(Math.hypot(P[0]-player.x,P[1]-player.z)>7)return;T.push({x:P[0],z:P[1],r:2.2,label:def.ic+' '+def.n+' · shop',act:()=>openShop(def)});});}catch(e){}
    const h=H(),d=RDAY(),done=h.fossDay===d?(h.fossed||[]).filter(i=>!h.pick||(h.fossed||[]).filter(j=>j===i).length>=2):[];fossSpots().forEach(f=>{if(!done.includes(f.i)&&Math.hypot(f.x-player.x,f.z-player.z)<6)T.push({x:f.x,z:f.z,r:2.2,label:'🔍 Fossick here',act:()=>fossick(f)});});
  }catch(e){console.warn('brickq targets',e);}return T;};
  /* fossick spots show as small dirt marks with a pick */
  let marks=null;function markTick(){if(!inBrk()){if(marks)marks.visible=false;return;}if(!marks){const S0=fossSpots();if(!S0.length)return;marks=new THREE.Group();marks.__islKeep=1;
      S0.forEach(f=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.CircleGeometry(.7,12),new THREE.MeshLambertMaterial({color:0x7a3a1e}));m.rotation.x=-Math.PI/2;g.add(m);
        const hd=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,.06),new THREE.MeshLambertMaterial({color:0x8a5a32}));hd.position.set(.3,.4,.1);hd.rotation.z=.4;g.add(hd);const pk=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.08),new THREE.MeshLambertMaterial({color:0x6a6e74}));pk.position.set(.12,.82,.1);pk.rotation.z=.4;g.add(pk);
        g.position.set(f.x,groundY(f.x,f.z)+.03,f.z);f.g=g;marks.add(g);});marks.traverse(o=>{o.__pxSkip=1;});scene.add(marks);}
    marks.visible=true;const h=H(),d=RDAY(),done=h.fossDay===d?h.fossed||[]:[];fossSpots().forEach(f=>{if(f.g)f.g.children[1].visible=f.g.children[2].visible=!done.includes(f.i);});}
  let last=performance.now();(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,((now||last)-last)/1000);last=now||last;try{npcTick(dt);markTick();kipVest();}catch(e){}})();
  Object.assign(BRICKQ,{H,NPC,fossSpots,fossick,smoko,rideGo:ride,mgOpen,addBricks,brickGet,step,CH});
})();
